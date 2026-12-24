// swift-tools-version: 5.10
import PackageDescription

let package = Package(
    name: "QuickCap",
    platforms: [.macOS("26.0")],
    dependencies: [
        // 软件更新（从 GitHub 上的 appcast.xml 查新版本）
        .package(url: "https://github.com/sparkle-project/Sparkle", exact: "2.10.1"),
    ],
    targets: [
        // 主程序和识别服务共用：XPC 接口、怎么调 Vision
        .target(
            name: "QuickCapOCRKit",
            path: "Sources/QuickCapOCRKit"
        ),
        .executableTarget(
            name: "QuickCap",
            dependencies: ["QuickCapOCRKit", .product(name: "Sparkle", package: "Sparkle")],
            path: "Sources/QuickCap",
            // Sparkle.framework 放在 QuickCap.app/Contents/Frameworks
            linkerSettings: [.unsafeFlags(["-Xlinker", "-rpath", "-Xlinker", "@executable_path/../Frameworks"])]
        ),
        // 文字识别服务：打包成 QuickCap.app/Contents/XPCServices/QuickCapOCR.xpc
        .executableTarget(
            name: "QuickCapOCR",
            dependencies: ["QuickCapOCRKit"],
            path: "Sources/QuickCapOCR"
        ),
    ]
)
