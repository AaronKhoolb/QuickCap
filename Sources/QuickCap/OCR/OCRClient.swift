import AppKit
import os
import QuickCapOCRKit
import Vision

/// 把识别交给识别服务（QuickCapOCR.xpc）。服务退出（模型坏了自己退出、崩溃、被系统杀掉）后，
/// 下一次请求系统会自动重新开一个进程；请求半路断了就重发。
/// app 里没有服务（开发时直接跑 swift build 出来的二进制）就在本进程里认
@MainActor
final class OCRClient {
    static let shared = OCRClient()

    enum Source {
        case image(CGImage)
        case file(URL)
    }

    private let log = Logger(subsystem: "io.github.aaronkhoolb.QuickCap", category: "ocr")
    private var connection: NSXPCConnection?
    /// 调试：上一次回复是哪个服务进程给的
    var debugLastPid: Int32?
    /// 不走服务时，本进程里的模型坏了：以后都用 CPU 认
    private var localBroken = false
    private static let localQueue = DispatchQueue(label: "ocr.local", qos: .userInitiated, attributes: .concurrent)
    /// 半路断了最多重发几次（服务换进程时手上的请求会断一次）
    private static let attempts = 3
    /// 一直没回音就算失败（模型重新加载最久见过 39 秒）
    private static let timeout: TimeInterval = 90

    private static let serviceURL = Bundle.main.bundleURL.appendingPathComponent("Contents/XPCServices/QuickCapOCR.xpc")
    private let hasService = FileManager.default.fileExists(atPath: OCRClient.serviceURL.path)

    // MARK: 请求

    func recognize(_ source: Source, options: OCROptions, completion: @escaping @MainActor (OCRReply) -> Void) {
        guard hasService else { return local(source, options, completion) }
        let opts = OCRCoding.encode(options)
        // 图先拆成格式和像素，重发时不用再拆
        let payload: (Data, Data)?
        switch source {
        case .image(let img): payload = OCRImageFormat.split(img).map { (OCRCoding.encode($0.0), $0.1) }
        case .file: payload = nil
        }
        if case .image = source, payload == nil { return completion(OCRReply(error: "couldn’t read image pixels")) }
        send(attempt: 1, completion: completion) { proxy, reply in
            switch source {
            case .image: proxy.recognize(pixels: payload!.1, format: payload!.0, options: opts, reply: reply)
            case .file(let url): proxy.recognize(path: url.path, options: opts, reply: reply)
            }
        }
    }

    func warmUp(options: OCROptions, completion: @escaping @MainActor (OCRReply) -> Void) {
        guard hasService else {
            let localBroken = localBroken
            Self.localQueue.async {
                let ok = localBroken || OCREngine.selfCheck(options: options)
                DispatchQueue.main.async { MainActor.assumeIsolated {
                    if !ok { self.markLocalBroken() }
                    completion(OCRReply())
                } }
            }
            return
        }
        let opts = OCRCoding.encode(options)
        send(attempt: 1, completion: completion) { proxy, reply in proxy.warmUp(options: opts, reply: reply) }
    }

    // MARK: 服务

    /// 发一次请求。回来一定在主线程、只回一次；断了就重发
    private func send(attempt: Int, completion: @escaping @MainActor (OCRReply) -> Void,
                      _ call: @escaping (OCRServiceProtocol, @escaping (Data) -> Void) -> Void) {
        let done = Once()
        let finish: @Sendable (OCRReply) -> Void = { reply in
            guard done.claim() else { return }
            DispatchQueue.main.async { MainActor.assumeIsolated { completion(reply) } }
        }
        let retry: @Sendable (String) -> Void = { why in
            guard done.claim() else { return }
            DispatchQueue.main.async { MainActor.assumeIsolated {
                guard attempt < Self.attempts else {
                    self.log.error("text recognition service failed: \(why, privacy: .public)")
                    completion(OCRReply(error: "text recognition service unavailable (\(why))"))
                    return
                }
                self.log.info("text recognition request interrupted (\(why, privacy: .public)), retrying")
                // 服务正在退出换进程：等一下再发，免得连上的还是那个要退出的
                DispatchQueue.main.asyncAfter(deadline: .now() + 1.5 * Double(attempt)) {
                    self.send(attempt: attempt + 1, completion: completion, call)
                }
            } }
        }
        let proxy = service().remoteObjectProxyWithErrorHandler { error in
            retry((error as NSError).localizedDescription)
        }
        guard let proxy = proxy as? OCRServiceProtocol else { return retry("no proxy") }
        call(proxy) { data in
            guard let reply = OCRCoding.decode(OCRReply.self, from: data) else { return finish(OCRReply(error: "bad reply")) }
            if reply.serviceRestarting {
                Logger(subsystem: "io.github.aaronkhoolb.QuickCap", category: "ocr")
                    .notice("text recognition model was unusable; service \(reply.pid) is restarting")
            }
            DispatchQueue.main.async { MainActor.assumeIsolated { OCRClient.shared.debugLastPid = reply.pid } }
            // 没认出来、服务正在换进程：交给新进程再认一次（新进程会重新编译模型）
            if reply.error != nil, reply.serviceRestarting { return retry("model unusable, service restarting") }
            finish(reply)
        }
        DispatchQueue.main.asyncAfter(deadline: .now() + Self.timeout) {
            guard !done.isClaimed else { return }
            // 卡住了：断开重连（下一次请求会连到新进程或者同一个服务的新连接）
            self.connection?.invalidate()
            self.connection = nil
            retry("timed out")
        }
    }

    private func service() -> NSXPCConnection {
        if let c = connection { return c }
        let c = NSXPCConnection(serviceName: ocrServiceName)
        c.remoteObjectInterface = NSXPCInterface(with: OCRServiceProtocol.self)
        // 服务进程退出（interrupted）：同一个连接下次用的时候系统会自动重新开服务，不用管。
        // 连接作废（invalidated，比如服务找不到）：丢掉，下次新建
        c.invalidationHandler = { [weak self] in
            DispatchQueue.main.async { MainActor.assumeIsolated {
                if self?.connection === c { self?.connection = nil }
            } }
        }
        c.resume()
        connection = c
        return c
    }

    // MARK: 本进程里认（没有服务时）

    private func local(_ source: Source, _ options: OCROptions, _ completion: @escaping @MainActor (OCRReply) -> Void) {
        nonisolated(unsafe) let handler: VNImageRequestHandler
        switch source {
        case .image(let img): handler = VNImageRequestHandler(cgImage: img)
        case .file(let url): handler = VNImageRequestHandler(url: url)
        }
        let preferCPU = localBroken
        Self.localQueue.async {
            let outcome = OCREngine.recognize(handler, options: options, preferCPU: preferCPU)
            DispatchQueue.main.async { MainActor.assumeIsolated {
                if outcome.modelBroken { self.markLocalBroken() }
                completion(outcome.reply)
            } }
        }
    }

    private func markLocalBroken() {
        guard !localBroken else { return }
        localBroken = true
        log.error("text recognition model unusable in-process; using CPU until relaunch")
    }
}

/// 只让第一个调用的过（回复、出错、超时谁先到算谁）
private final class Once: @unchecked Sendable {
    private let lock = NSLock()
    private var claimed = false
    func claim() -> Bool { lock.withLock { defer { claimed = true }; return !claimed } }
    var isClaimed: Bool { lock.withLock { claimed } }
}
