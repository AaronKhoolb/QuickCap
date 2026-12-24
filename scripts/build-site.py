#!/usr/bin/env python3
"""Generates docs/index.html (English) and docs/zh/index.html (Chinese) for GitHub Pages.
Edit the text in T below, then run: python3 scripts/build-site.py"""
import json, sys, pathlib, random, plistlib

root = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else pathlib.Path(__file__).resolve().parent.parent / "docs"
SITE = "https://aaronkhoolb.github.io/QuickCap/"
REPO = "https://github.com/AaronKhoolb/QuickCap"
DL = REPO + "/releases/latest"
VER = plistlib.loads((pathlib.Path(__file__).resolve().parent.parent / "Resources/Info.plist").read_bytes())["CFBundleShortVersionString"]
CMD = "xattr -dr com.apple.quarantine /Applications/QuickCap.app"

def svg(d, w=1.8):
    return f'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{d}</svg>'

I = {
 "arrow": svg('<path d="M6 18 18 6M9 6h9v9"/>'),
 "box": svg('<rect x="4" y="6" width="16" height="12" rx="2"/>'),
 "pen": svg('<path d="M4 17c3-6 5 2 8-3s4-7 8-8"/>'),
 "hl": svg('<path d="m14 4 6 6-8 8H6v-6zM4 21h16"/>'),
 "pix": svg('<path d="M4 4h5v5H4zM15 4h5v5h-5zM9.5 9.5h5v5h-5zM4 15h5v5H4zM15 15h5v5h-5z"/>'),
 "num": svg('<circle cx="12" cy="12" r="8"/><path d="M11 9l1.5-1v8"/>'),
 "undo": svg('<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>'),
 "cursor": svg('<path d="M5 3l14 7-6 2-2 6z"/>', 1.6),
 "link": svg('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>', 2),
 "wifi": svg('<path d="M3 9a13 13 0 0 1 18 0M6 12.5a8 8 0 0 1 12 0M9 16a3.5 3.5 0 0 1 6 0"/><circle cx="12" cy="19" r=".8" fill="currentColor"/>', 2),
 "check": svg('<path d="m5 12 5 5 9-10"/>', 2.6),
 "lock": svg('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', 2.4),
 "all": svg('<path d="M4 9V5h4M16 5h4v4M20 15v4h-4M8 19H4v-4M12 9v6M9 12h6"/>'),
 "scan": svg('<path d="M4 9V5h4M16 5h4v4M20 15v4h-4M8 19H4v-4M8 10h8M8 14h5"/>'),
 "shelf": svg('<path d="M6 4h12M5 7h14"/><rect x="4" y="10" width="16" height="10" rx="2"/>'),
 "f_scroll": svg('<rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M12 7.5v9M9.5 9.5 12 7l2.5 2.5M9.5 14.5 12 17l2.5-2.5"/>', 1.6),
 "f_window": svg('<rect x="2.5" y="4.5" width="19" height="15" rx="3"/><path d="M2.5 9h19"/><circle cx="5.6" cy="6.8" r=".55" fill="currentColor"/><circle cx="7.6" cy="6.8" r=".55" fill="currentColor"/><circle cx="9.6" cy="6.8" r=".55" fill="currentColor"/>', 1.6),
 "f_otp": svg('<rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/><path d="M12 14.5v2"/>', 1.6),
 "f_hdr": svg('<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>', 1.6),
 "f_timer": svg('<circle cx="12" cy="13" r="8"/><path d="M12 9v4.2l2.6 1.6M9.5 2.5h5"/>', 1.6),
 "f_keys": svg('<path d="M9 6.5a2.5 2.5 0 1 0-2.5 2.5H9zM15 6.5A2.5 2.5 0 1 1 17.5 9H15zM9 17.5A2.5 2.5 0 1 1 6.5 15H9zM15 17.5a2.5 2.5 0 1 0 2.5-2.5H15zM9 9h6v6H9z"/>', 1.6),
 "dl": svg('<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>', 2),
 "gh": '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.6 2.4 1.1 3 .8.1-.6.3-1.1.6-1.3-2.2-.3-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.7 0 0 .8-.3 2.7 1a9.4 9.4 0 0 1 5 0c1.9-1.3 2.7-1 2.7-1 .5 1.4.2 2.4.1 2.7.6.7 1 1.6 1 2.7 0 3.9-2.3 4.7-4.6 5 .4.3.7.9.7 1.9V21c0 .3.2.6.7.5A10 10 0 0 0 12 2z"/></svg>',
}


T = {
"en": dict(
 og_alt="QuickCap captures hanging on a Shelf along the top of a Mac desktop.",
 lang="en", path="", alt_path="zh/", alt_label="中文", alt_hreflang="zh-Hans", prefix="", ogl="en_US",
 title="QuickCap – Free, open source screenshot app for Mac",
 desc="QuickCap is a free, open source, native screenshot app for macOS. Capture an area, window or screen, annotate, add backgrounds, scan text and QR codes, take scrolling captures and pin images to the desktop.",
 keywords="Mac screenshot app, macOS screenshot tool, free screenshot app Mac, open source screenshot, screen capture Mac, scrolling screenshot Mac, OCR Mac, copy text from image Mac, QR code scanner Mac, annotate screenshot, pin screenshot, screenshot background",
 nav=["Features", "More", "Install"], dl="Download",
 h1="Screenshots that stay <br>within reach.",
 sub="QuickCap is a free, open source screenshot tool for the Mac. Every capture hangs on a Shelf at the top of your screen, ready to drag into any app.",
 btn_dl="Download for Mac", btn_gh="View on GitHub",
 fine="macOS 26 Tahoe or later · Apple Silicon · MIT License",
 films=[("capture", "Capture", "Select, mark up, done.", "Press ⇧⌘2 and drag. The selection snaps to edges, and the arrow, box, pen, text, highlighter, pixelate and counter tools are right there."),
        ("shelf", "Shelf", "Every capture, one drag away.", "Captures hang on a rope at the top of your screen. Drag one into any app, copy its image or text, or toss it."),
        ("background", "Background", "Ready to share in one key.", "Press G to set the capture on a gradient, your wallpaper or a solid color, with padding and a shadow."),
        ("scan", "Scan Text", "Copy text from anything.", "Press ⇧⌘1 and drag over text to copy it. Select a QR code and QuickCap offers to open the link or join the Wi‑Fi."),
        ("pin", "Pin", "Keep a reference in view.", "Pin a capture above every window. Drag it anywhere, and press 1–9 to fade it.")],
 more_h="And the rest.",
 feats=[("f_scroll", "Scrolling capture", "Scroll yourself, or press A and QuickCap scrolls and stitches for you."), ("f_window", "Window captures", "Keep the real macOS shadow, or hold ⌥ to leave it out."),
        ("f_otp", "Two-factor codes", "Scan a setup QR code and see the live 6-digit code, ready to paste."), ("f_hdr", "HDR", "On HDR displays, captures keep their brightness as HEIC with a gain map."),
        ("f_timer", "Timer", "3, 5 or 10 seconds, for menus and hover states."), ("f_keys", "Your shortcuts", "No keys are taken until you pick them in the welcome window.")],
 i_h="Install", i_sub="Free, and ready in about a minute.",
 steps=[("Download", f'Get the latest <code>.dmg</code> from <a href="{DL}">GitHub Releases</a>.'),
        ("Move to Applications", "Open the DMG and drag QuickCap into Applications."),
        ("Allow the first launch", "QuickCap isn't notarized yet. Open it once, then choose <b>Open Anyway</b> in System Settings → Privacy & Security, or run:"),
        ("Set it up", "The welcome window asks for permissions and lets you pick shortcuts. QuickCap doesn't take any keys until you do.")],
 copy="Copy", copied="Copied",
 foot="QuickCap is free software under the MIT License.",
 foot_links=[("GitHub", REPO), ("Releases", REPO + "/releases"), ("Report an Issue", REPO + "/issues")],
 js=dict(start="Try it: open the capture screen", capture="Capture"),
),
"zh": dict(
 og_alt="QuickCap 的截图挂在 Mac 桌面顶部的截图架上。",
 lang="zh-Hans", path="zh/", alt_path="", alt_label="English", alt_hreflang="en", prefix="../", ogl="zh_CN",
 title="QuickCap – 免费开源的 Mac 截图软件，支持长截图和文字识别",
 desc="QuickCap 是一款免费、开源的 macOS 原生截图软件。截区域、窗口或全屏，直接标注、加背景，识别文字和二维码，支持滚动截图和钉在桌面。",
 keywords="Mac 截图软件, Mac 截图工具, macOS 截图, 免费截图软件, 开源截图, Mac 截屏, Mac 长截图, 滚动截图, Mac 文字识别, OCR, 图片转文字, 二维码识别, 截图标注, 截图贴图, 钉图",
 nav=["功能", "更多", "安装"], dl="下载",
 h1="截下来的图，<br>一直在手边。",
 sub="QuickCap 是一款免费开源的 Mac 截图工具。每张截图都挂在屏幕顶部的截图架上，随手拖进任何应用。",
 btn_dl="下载 Mac 版", btn_gh="在 GitHub 查看",
 fine="macOS 26 Tahoe 或更新 · Apple Silicon · MIT 许可证",
 films=[("capture", "截图", "框选，标注，完成。", "按 ⇧⌘2 拖一下，选框会吸附边缘；箭头、方框、画笔、文字、荧光笔、马赛克、序号都在手边。"),
        ("shelf", "截图架", "每张截图，拖一下就能用。", "截图挂在屏幕顶部的绳子上。拖进任何应用，复制图片或文字，不要了就扔掉。"),
        ("background", "加背景", "一个键，直接能发。", "按 G，把截图放到渐变、桌面壁纸或纯色上，带边距和阴影。"),
        ("scan", "识字", "什么上面的字都能复制。", "按 ⇧⌘1 拖过文字就复制好；框住二维码，可以直接打开链接或连 Wi‑Fi。"),
        ("pin", "钉在桌面", "参考图一直在眼前。", "把截图钉在所有窗口上面，拖到哪都行，按 1–9 调透明度。")],
 more_h="还有这些。",
 feats=[("f_scroll", "滚动截图", "自己滚，或按 A 让 QuickCap 自动滚、边滚边拼。"), ("f_window", "窗口截图", "保留 macOS 原生阴影，按住 ⌥ 就不带。"),
        ("f_otp", "两步验证码", "扫一下设置二维码，直接看到当前 6 位验证码。"), ("f_hdr", "HDR", "HDR 屏幕上截的图保留原本亮度，存成带增益图的 HEIC。"),
        ("f_timer", "定时", "3、5、10 秒，截菜单和悬停效果。"), ("f_keys", "快捷键你定", "你在欢迎窗口里设之前，一个键都不占。")],
 i_h="安装", i_sub="免费，大约一分钟就能装好。",
 steps=[("下载", f'在 <a href="{DL}">GitHub Releases</a> 下载最新的 <code>.dmg</code>。'),
        ("拖进应用程序", "打开 DMG，把 QuickCap 拖到「应用程序」。"),
        ("允许第一次打开", "QuickCap 还没有经过 Apple 公证。先打开一次，再到 系统设置 → 隐私与安全性 点 <b>仍要打开</b>；或者在终端运行："),
        ("完成设置", "欢迎窗口会请你给权限、选快捷键。你不设，QuickCap 一个键都不占。")],
 copy="复制", copied="已复制",
 foot="QuickCap 是基于 MIT 许可证的自由软件。",
 foot_links=[("GitHub", REPO), ("Releases", REPO + "/releases"), ("反馈问题", REPO + "/issues")],
 js=dict(start="试一试：打开截图界面", capture="Capture"),
),
}

def tries(lst):
    return '<div class="try">' + "".join(f'<span><kbd>{k}</kbd>{v}</span>' if k not in ("Click","Drag","点","拖") else f'<span><b style="font-weight:600;color:var(--ink)">{k}</b> {v}</span>' for k, v in lst) + "</div>"

def page(t):
    a = t["prefix"] + "assets/"
    url = SITE + t["path"]
    ld = {"@context": "https://schema.org", "@type": "SoftwareApplication", "name": "QuickCap",
          "operatingSystem": "macOS 26 or later", "applicationCategory": "UtilitiesApplication", "applicationSubCategory": "Screenshot",
          "softwareVersion": VER, "processorRequirements": "Apple Silicon", "isAccessibleForFree": True,
          "author": {"@type": "Person", "name": "AaronKhoolb", "url": "https://github.com/AaronKhoolb"},
          "sameAs": [REPO], "featureList": [f[1] + ": " + f[3] for f in t["films"]] + [f[1] + ": " + f[2] for f in t["feats"]],
          "description": t["desc"], "url": url, "downloadUrl": DL, "license": "https://opensource.org/licenses/MIT",
          "image": SITE + "assets/icon.png", "screenshot": SITE + "assets/og.png",
          "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"}, "inLanguage": t["lang"]}
    steps = []
    for i, (hh, pp) in enumerate(t["steps"]):
        extra = f'<span class="cmd"><code>{CMD}</code><button class="copy" data-copy="{CMD}" data-done="{t["copied"]}">{t["copy"]}</button></span>' if i == 2 else ""
        steps.append(f'<li class="step"><span class="n">{i + 1}</span><div><h3>{hh}</h3><p>{pp}</p>{extra}</div></li>')
    flinks = "".join(f'<a href="{u}">{n}</a>' for n, u in t["foot_links"])
    tabs = "".join(f'<button class="ftab" role="tab" aria-selected="{str(i == 0).lower()}" data-film="{k}" data-title="{ti}" data-desc="{d}">{lb}</button>' for i, (k, lb, ti, d) in enumerate(t["films"]))
    feats = "".join(f'<div class="feat"><span class="fi">{I[k]}</span><h3>{a}</h3><p>{b}</p></div>' for k, a, b in t["feats"])
    return f"""<!doctype html>
<html lang="{t["lang"]}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{t["title"]}</title>
<meta name="description" content="{t["desc"]}">
<meta name="keywords" content="{t["keywords"]}">
<link rel="canonical" href="{url}">
<link rel="alternate" hreflang="en" href="{SITE}">
<link rel="alternate" hreflang="zh-Hans" href="{SITE}zh/">
<link rel="alternate" hreflang="x-default" href="{SITE}">
<meta name="theme-color" content="#ffffff">
<meta name="color-scheme" content="light">
<meta property="og:type" content="website">
<meta property="og:site_name" content="QuickCap">
<meta property="og:title" content="{t["title"]}">
<meta property="og:description" content="{t["desc"]}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{SITE}assets/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="{t["ogl"]}">
<meta property="og:locale:alternate" content="{"zh_CN" if t["ogl"] == "en_US" else "en_US"}">
<meta property="og:image:alt" content="{t["og_alt"]}">
<meta name="twitter:image:alt" content="{t["og_alt"]}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{t["title"]}">
<meta name="twitter:description" content="{t["desc"]}">
<meta name="twitter:image" content="{SITE}assets/og.png">
<link rel="icon" type="image/png" href="{a}favicon.png">
<link rel="apple-touch-icon" href="{a}apple-touch-icon.png">
<link rel="stylesheet" href="{a}style.css">
<script>document.documentElement.classList.add("js")</script>
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
</head>
<body>
<header class="nav" id="nav"><div class="nav-inner">
  <a class="brand" href="#top"><img src="{a}icon.png" alt="" width="22" height="22">QuickCap</a>
  <a class="lnk hide-s" href="#features">{t["nav"][0]}</a>
  <a class="lnk hide-s" href="#more">{t["nav"][1]}</a>
  <a class="lnk hide-s" href="#install">{t["nav"][2]}</a>
  <a class="lnk" href="{t["prefix"]}{t["alt_path"]}" hreflang="{t["alt_hreflang"]}">{t["alt_label"]}</a>
  <a class="get" href="{DL}">{t["dl"]}</a>
</div></header>

<main id="top">
<section class="hero">
  <div class="intro">
    <h1 class="rv" style="--d:.05s">{t["h1"]}</h1>
    <p class="sub rv" style="--d:.12s">{t["sub"]}</p>
    <div class="ctas rv" style="--d:.19s"><a class="btn" href="{DL}">{t["btn_dl"]}</a><a class="more" href="{REPO}">{t["btn_gh"]}</a></div>
    <p class="note rv" style="--d:.26s">{t["fine"]}</p>
  </div>
</section>

<section class="films" id="features">
  <div class="ftabs rv" style="--d:.32s" role="tablist"><div class="ftabs-in">{tabs}</div></div>
  <div class="fcap rv" style="--d:.37s" id="fcap" aria-live="polite"><h3>{t["films"][0][2]}</h3><p>{t["films"][0][3]}</p></div>
  <div class="film-wrap rv far" style="--d:.42s"><div class="screen-wrap" id="film" aria-hidden="true"></div></div>
  <div class="fprog-track"><div id="fprog"></div></div>
  <ul class="vh">{"".join(f"<li><h3>{lb}: {ti}</h3><p>{d}</p></li>" for k, lb, ti, d in t["films"])}</ul>
</section>

<section class="soft" id="more">
  <div class="intro"><h2>{t["more_h"]}</h2></div>
  <div class="feats">{feats}</div>
</section>

<section id="install">
  <div class="install">
    <div class="ins-head">
      <h2>{t["i_h"]}</h2>
      <p class="sub">{t["i_sub"]}</p>
      <div class="ctas"><a class="btn" href="{DL}">{t["btn_dl"]}</a><a class="more" href="{REPO}">{t["btn_gh"]}</a></div>
      <p class="note">{t["fine"]}</p>
    </div>
    <ol class="steps">{"".join(steps)}</ol>
  </div>
</section>
</main>

<footer><div class="wrap"><span>{t["foot"]}</span><nav>{flinks}</nav></div></footer>
<script>window.QC = {json.dumps(t["js"], ensure_ascii=False)};</script>
<script src="{a}site.js" defer></script>
</body>
</html>
"""

for k, t in T.items():
    out = root / t["path"] / "index.html"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(page(t), encoding="utf-8")
    print("wrote", out)
