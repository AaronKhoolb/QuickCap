import AppKit
import CoreML
import Vision

/// 真正调 Vision 认字的地方，识别服务和主程序（找不到服务时）共用。都是同步的，在后台线程调。
///
/// 为什么要 CPU 兜底和"模型坏了"的判断：Vision 的识别模型由系统编译好放在神经网络引擎的缓存里，
/// 磁盘快满时系统清缓存会把它删掉。已经加载过模型的进程还拿着旧的句柄，之后每次都报
/// "E5RT Error … precompiled_compute_operation … (Code: 13)"，系统不会自己恢复，只有换个进程才好。
/// 实测 2026-12-07 04:48 系统清缓存后，QuickCap 和系统自己的 visualintelligenced 都是这样
public enum OCREngine {
    public struct Outcome: Sendable {
        public var reply: OCRReply
        /// 默认计算设备上的模型坏了：这个进程以后都别再用它（服务就该退出换进程了）
        public var modelBroken: Bool
    }

    /// 认一张图。preferCPU：已经知道模型坏了，直接用 CPU 认
    public static func recognize(_ handler: VNImageRequestHandler, options: OCROptions, preferCPU: Bool) -> Outcome {
        let started = Date()
        func finish(_ lines: [OCRLine], error: String? = nil, cpu: Bool, broken: Bool) -> Outcome {
            Outcome(reply: OCRReply(lines: lines, error: error, usedCPUFallback: cpu,
                                    seconds: Date().timeIntervalSince(started)), modelBroken: broken)
        }
        if preferCPU {
            do { return finish(try perform(handler, options: options, cpu: true), cpu: true, broken: true) }
            catch { return finish([], error: describe(error), cpu: true, broken: true) }
        }
        do {
            let lines = try perform(handler, options: options, cpu: false)
            // 一个字都没认出来：可能图里本来就没字，也可能模型坏了却没报错。拿测试图认一下就知道
            if lines.isEmpty, !selfCheck(options: options) {
                return finish((try? perform(handler, options: options, cpu: true)) ?? [], cpu: true, broken: true)
            }
            return finish(lines, cpu: false, broken: false)
        } catch {
            // 默认设备报错：换 CPU 再认这一张。
            // CPU 也报错：CPU 用的也是同一份编译好的模型，磁盘快满时系统每隔几秒清一次缓存，两边一起坏（实测）。
            // 还是算模型坏了：服务换个进程，新进程会重新编译模型（要二三十秒），请求方会再发一次
            do { return finish(try perform(handler, options: options, cpu: true), cpu: true, broken: true) }
            catch let cpuError { return finish([], error: describe(cpuError), cpu: true, broken: true) }
        }
    }

    /// 认一张写好字的小图。认得出来就是模型正常（也顺便让模型先加载好）
    public static func selfCheck(options: OCROptions) -> Bool {
        guard let img = testImage else { return false }
        return (try? perform(VNImageRequestHandler(cgImage: img), options: options, cpu: false))?.isEmpty == false
    }

    private static func perform(_ handler: VNImageRequestHandler, options: OCROptions, cpu: Bool) throws -> [OCRLine] {
        #if DEBUG
        if options.simulateBrokenModel, !cpu { throw SimulatedFailure() }
        #endif
        let request = VNRecognizeTextRequest()
        request.recognitionLevel = .accurate
        request.usesLanguageCorrection = true
        if options.language == "auto" {
            request.recognitionLanguages = ["zh-Hans", "zh-Hant", "en-US"]
            // 中文排在前面时，大图里的英文会按中文模型认，容易认错（QuickCap 认成 OuickCap）。
            // 让它自己判断每段是什么语言就都对了
            request.automaticallyDetectsLanguage = true
        } else {
            request.recognitionLanguages = [options.language]
            request.automaticallyDetectsLanguage = false
        }
        if cpu { try useCPU(request) }
        try handler.perform([request])
        return (request.results ?? []).compactMap { o in
            guard let s = o.topCandidates(1).first?.string, !s.isEmpty else { return nil }
            return OCRLine(text: s, box: o.boundingBox)
        }
    }

    /// 每个阶段都换成 CPU（不走神经网络引擎上编译好的那份模型）
    private static func useCPU(_ request: VNRequest) throws {
        for (stage, devices) in try request.supportedComputeStageDevices {
            if let cpu = devices.first(where: { if case .cpu = $0 { return true } else { return false } }) {
                request.setComputeDevice(cpu, for: stage)
            }
        }
    }

    private static func describe(_ error: Error) -> String {
        let e = error as NSError
        return "\(e.domain) \(e.code): \(e.localizedDescription)"
    }

    private struct SimulatedFailure: LocalizedError {
        var errorDescription: String? { "simulated broken model" }
    }

    /// 简体、繁体、英文都有的测试图
    public static let testImage: CGImage? = {
        let lines = ["Screenshot capture test", "截图识别中文测试", "繁體中文辨識測試", "Mixed 混合 text 2026"]
        let size = CGSize(width: 460, height: CGFloat(lines.count) * 40 + 12)
        guard let ctx = CGContext(data: nil, width: Int(size.width), height: Int(size.height), bitsPerComponent: 8,
                                  bytesPerRow: 0, space: CGColorSpace(name: CGColorSpace.sRGB)!,
                                  bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue) else { return nil }
        ctx.setFillColor(CGColor(gray: 1, alpha: 1))
        ctx.fill(CGRect(origin: .zero, size: size))
        NSGraphicsContext.saveGraphicsState()
        NSGraphicsContext.current = NSGraphicsContext(cgContext: ctx, flipped: false)
        for (i, l) in lines.enumerated() {
            (l as NSString).draw(at: CGPoint(x: 10, y: size.height - CGFloat(i + 1) * 40),
                                 withAttributes: [.font: NSFont.systemFont(ofSize: 24), .foregroundColor: NSColor.black])
        }
        NSGraphicsContext.restoreGraphicsState()
        return ctx.makeImage()
    }()
}
