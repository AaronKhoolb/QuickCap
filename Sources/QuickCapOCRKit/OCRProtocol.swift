import CoreGraphics
import Foundation

/// 识别服务（QuickCapOCR.xpc）的 bundle id，也是 XPC 服务名
public let ocrServiceName = "io.github.aaronkhoolb.QuickCap.OCR"

/// 主程序和识别服务之间的接口。数据都用 Data 传（属性列表编码），不用自己写 NSSecureCoding 类
@objc public protocol OCRServiceProtocol {
    /// 认一张图。pixels 是原始像素（大图走 XPC 的共享内存，不再编码一遍），format 是 OCRImageFormat。
    /// 回来的是 OCRReply 编码后的数据
    func recognize(pixels: Data, format: Data, options: Data, reply: @escaping (Data) -> Void)
    /// 认一个图片文件（截图架上的图；服务和主程序一样没有沙盒，直接按路径读）
    func recognize(path: String, options: Data, reply: @escaping (Data) -> Void)
    /// 认一张小测试图，让模型先加载好；顺便查模型有没有坏。回来的是 OCRReply
    func warmUp(options: Data, reply: @escaping (Data) -> Void)
}

/// 怎么认
public struct OCROptions: Codable, Sendable {
    /// "auto" 或 Vision 的语言代码
    public var language: String
    /// 只有调试版会设：当成神经网络引擎上的模型坏了（每次都报错），用来验证自动恢复
    public var simulateBrokenModel: Bool

    public init(language: String = "auto", simulateBrokenModel: Bool = false) {
        self.language = language
        self.simulateBrokenModel = simulateBrokenModel
    }
}

/// 认出来的一段字，box 是在图里的位置（0…1，原点左下，和 Vision 一样）
public struct OCRLine: Codable, Sendable, Equatable {
    public var text: String
    public var box: CGRect

    public init(text: String, box: CGRect) {
        self.text = text
        self.box = box
    }
}

/// 识别结果
public struct OCRReply: Codable, Sendable {
    public var lines: [OCRLine]
    /// 失败时的原因（成功时是 nil）
    public var error: String?
    /// 默认的计算设备（神经网络引擎）认失败了，这一张是退回 CPU 认出来的
    public var usedCPUFallback: Bool
    /// 服务发现模型坏了，回完这一次就退出，下一次请求系统会重新开一个干净的进程
    public var serviceRestarting: Bool
    /// 服务进程号（调试看是不是换了进程）
    public var pid: Int32
    public var seconds: Double

    public init(lines: [OCRLine] = [], error: String? = nil, usedCPUFallback: Bool = false,
                serviceRestarting: Bool = false, pid: Int32 = getpid(), seconds: Double = 0) {
        self.lines = lines
        self.error = error
        self.usedCPUFallback = usedCPUFallback
        self.serviceRestarting = serviceRestarting
        self.pid = pid
        self.seconds = seconds
    }
}

/// 一张图的像素格式。像素原样传过去（不转成 8 位，HDR 截图里的字不会被截断）
public struct OCRImageFormat: Codable, Sendable {
    public var width: Int
    public var height: Int
    public var bitsPerComponent: Int
    public var bitsPerPixel: Int
    public var bytesPerRow: Int
    public var bitmapInfo: UInt32
    /// 颜色空间名字（系统有名字的用名字，没有的用 ICC）
    public var colorSpaceName: String?
    public var colorSpaceICC: Data?

    /// 拆成格式和像素
    public static func split(_ image: CGImage) -> (OCRImageFormat, Data)? {
        guard let data = image.dataProvider?.data as Data? else { return nil }
        let cs = image.colorSpace ?? CGColorSpace(name: CGColorSpace.sRGB)!
        let name = cs.name as String?
        return (OCRImageFormat(width: image.width, height: image.height, bitsPerComponent: image.bitsPerComponent,
                               bitsPerPixel: image.bitsPerPixel, bytesPerRow: image.bytesPerRow,
                               bitmapInfo: image.bitmapInfo.rawValue, colorSpaceName: name,
                               colorSpaceICC: name == nil ? cs.copyICCData() as Data? : nil), data)
    }

    public func makeImage(_ pixels: Data) -> CGImage? {
        guard pixels.count >= bytesPerRow * height else { return nil }
        let cs = colorSpaceName.flatMap { CGColorSpace(name: $0 as CFString) }
            ?? colorSpaceICC.flatMap { CGColorSpace(iccData: $0 as CFData) }
            ?? CGColorSpace(name: CGColorSpace.sRGB)!
        guard let provider = CGDataProvider(data: pixels as CFData) else { return nil }
        return CGImage(width: width, height: height, bitsPerComponent: bitsPerComponent, bitsPerPixel: bitsPerPixel,
                       bytesPerRow: bytesPerRow, space: cs, bitmapInfo: CGBitmapInfo(rawValue: bitmapInfo),
                       provider: provider, decode: nil, shouldInterpolate: false, intent: .defaultIntent)
    }
}

public enum OCRCoding {
    public static func encode<T: Encodable>(_ value: T) -> Data {
        let e = PropertyListEncoder()
        e.outputFormat = .binary
        return (try? e.encode(value)) ?? Data()
    }

    public static func decode<T: Decodable>(_ type: T.Type, from data: Data) -> T? {
        try? PropertyListDecoder().decode(type, from: data)
    }
}
