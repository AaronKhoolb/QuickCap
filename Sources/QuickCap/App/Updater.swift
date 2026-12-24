import AppKit
import Combine
import Sparkle

/// 软件更新：Sparkle 读 GitHub 仓库里的 appcast.xml（地址、公钥写在 Info.plist 的 SUFeedURL、SUPublicEDKey）。
/// 下载的更新包要用发版时的私钥签过，签名对不上不会装
@MainActor
final class Updater: ObservableObject {
    static let shared = Updater()

    private let controller: SPUStandardUpdaterController
    private var observers: [NSKeyValueObservation] = []

    /// 自动检查更新（Sparkle 自己存在 UserDefaults 的 SUEnableAutomaticChecks）
    @Published var automaticallyChecks: Bool {
        didSet { if controller.updater.automaticallyChecksForUpdates != automaticallyChecks { controller.updater.automaticallyChecksForUpdates = automaticallyChecks } }
    }
    /// 正在检查、下载时按钮是灰的
    @Published private(set) var canCheck = false

    private init() {
        // 调试运行不检查（免得测试时弹更新窗口）
        controller = SPUStandardUpdaterController(startingUpdater: !DebugOptions.isDebugRun, updaterDelegate: nil, userDriverDelegate: nil)
        let u = controller.updater
        automaticallyChecks = u.automaticallyChecksForUpdates
        canCheck = u.canCheckForUpdates
        observers.append(u.observe(\.canCheckForUpdates, options: [.new]) { [weak self] u, _ in
            let v = u.canCheckForUpdates
            Task { @MainActor in self?.canCheck = v }
        })
        observers.append(u.observe(\.automaticallyChecksForUpdates, options: [.new]) { [weak self] u, _ in
            let v = u.automaticallyChecksForUpdates
            Task { @MainActor in if self?.automaticallyChecks != v { self?.automaticallyChecks = v } }
        })
    }

    /// 启动时调一次，把 Sparkle 建起来
    func start() { _ = controller }

    @objc func checkForUpdates() {
        // 菜单栏 app：先把自己放到前面，更新窗口才会出现在最上面
        NSApp.activate()
        controller.checkForUpdates(nil)
    }
}
