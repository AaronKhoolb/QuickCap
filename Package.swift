// swift-tools-version: 5.10
import PackageDescription

let package = Package(
    name: "QuickCap",
    platforms: [.macOS("26.0")],
    targets: [
        // 主程序和识别服务共用：XPC 接口、怎么调 Vision
        .target(
            name: "QuickCapOCRKit",
            path: "Sources/QuickCapOCRKit"
        ),
        .executableTarget(
            name: "QuickCap",
            dependencies: ["QuickCapOCRKit"],
            path: "Sources/QuickCap"
        ),
        // 文字识别服务：打包成 QuickCap.app/Contents/XPCServices/QuickCapOCR.xpc
        .executableTarget(
            name: "QuickCapOCR",
            dependencies: ["QuickCapOCRKit"],
            path: "Sources/QuickCapOCR"
        ),
    ]
)
