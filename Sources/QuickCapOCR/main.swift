import Foundation
import os
import QuickCapOCRKit
import Vision

/// QuickCap 的文字识别服务。由系统按需启动（QuickCap.app/Contents/XPCServices/QuickCapOCR.xpc），
/// 识别模型只加载在这个进程里。模型被系统清掉后这个进程就再也认不了（见 OCREngine 的说明），
/// 所以发现坏了：这一张先用 CPU 认完交回去，然后自己退出，下一次请求系统会开一个干净的进程重新加载模型
private let log = Logger(subsystem: ocrServiceName, category: "service")

private final class Service: NSObject, OCRServiceProtocol, @unchecked Sendable {
    private let lock = NSLock()
    /// 这个进程里的模型坏了：剩下的请求都用 CPU 认，等退出
    private var broken = false
    private let work = DispatchQueue(label: "ocr.work", qos: .userInitiated, attributes: .concurrent)

    func recognize(pixels: Data, format: Data, options: Data, reply: @escaping (Data) -> Void) {
        let opts = OCRCoding.decode(OCROptions.self, from: options) ?? OCROptions()
        work.async {
            guard let img = OCRCoding.decode(OCRImageFormat.self, from: format)?.makeImage(pixels) else {
                reply(OCRCoding.encode(OCRReply(error: "bad image data")))
                return
            }
            self.run(VNImageRequestHandler(cgImage: img), opts, reply)
        }
    }

    func recognize(path: String, options: Data, reply: @escaping (Data) -> Void) {
        let opts = OCRCoding.decode(OCROptions.self, from: options) ?? OCROptions()
        work.async { self.run(VNImageRequestHandler(url: URL(fileURLWithPath: path)), opts, reply) }
    }

    func warmUp(options: Data, reply: @escaping (Data) -> Void) {
        let opts = OCRCoding.decode(OCROptions.self, from: options) ?? OCROptions()
        work.async {
            if self.isBroken {
                reply(OCRCoding.encode(OCRReply(serviceRestarting: true)))
                return
            }
            let started = Date()
            let ok = OCREngine.selfCheck(options: opts)
            if !ok { self.markBroken("warm-up self-check failed") }
            reply(OCRCoding.encode(OCRReply(error: ok ? nil : "model self-check failed", serviceRestarting: !ok,
                                            seconds: Date().timeIntervalSince(started))))
        }
    }

    private var isBroken: Bool { lock.withLock { broken } }

    private func run(_ handler: VNImageRequestHandler, _ opts: OCROptions, _ reply: @escaping (Data) -> Void) {
        let outcome = OCREngine.recognize(handler, options: opts, preferCPU: isBroken)
        var r = outcome.reply
        if outcome.modelBroken {
            markBroken("recognition failed on the default device")
            r.serviceRestarting = true
        }
        reply(OCRCoding.encode(r))
    }

    private func markBroken(_ why: String) {
        let first = lock.withLock { () -> Bool in
            defer { broken = true }
            return !broken
        }
        guard first else { return }
        log.error("text recognition model unusable (\(why, privacy: .public)); restarting service")
        // 等回复送出去、手上别的请求做完再退出。退出后下一次请求系统会重新开一个进程
        work.asyncAfter(deadline: .now() + 1, flags: .barrier) { exit(0) }
    }
}

private final class Delegate: NSObject, NSXPCListenerDelegate {
    let service = Service()

    func listener(_ listener: NSXPCListener, shouldAcceptNewConnection c: NSXPCConnection) -> Bool {
        c.exportedInterface = NSXPCInterface(with: OCRServiceProtocol.self)
        c.exportedObject = service
        c.resume()
        return true
    }
}

private let delegate = Delegate()
private let listener = NSXPCListener.service()
listener.delegate = delegate
listener.resume()
