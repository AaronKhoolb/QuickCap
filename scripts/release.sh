#!/usr/bin/env bash
# Produce release artifacts for GitHub:
#   dist/QuickCap-<ver>.app.zip   — plain zipped .app
#   dist/QuickCap-<ver>.dmg       — drag-to-Applications installer
#
# bundle.sh runs first, then the .app is re-signed ad-hoc so the personal
# Apple Development identity (which embeds the developer's email) never
# ships in a public download.
set -euo pipefail
cd "$(dirname "$0")/.."

APP="build/QuickCap.app"
VERSION=$(/usr/libexec/PlistBuddy -c "Print CFBundleShortVersionString" Resources/Info.plist)
echo "→ Version: $VERSION"

bash scripts/bundle.sh release >/dev/null

# 项目在 Google Drive 里，Drive 会给 .xpc 这类包文件夹补上 FinderInfo，签名校验会报
# "detritus not allowed"，打进 zip 后下载的人还会看到"已损坏"。复制到 Drive 外面、不带扩展属性，在那里签名打包
WORK=$(/usr/bin/mktemp -d "${TMPDIR:-/tmp}/quickcap-release.XXXXXX")
/usr/bin/ditto --noextattr --noqtn "$APP" "$WORK/QuickCap.app"
# ditto 去不掉文件夹上的 FinderInfo（Sparkle 里的 .xpc 会带着），再清一遍
/usr/bin/xattr -cr "$WORK/QuickCap.app"
APP="$WORK/QuickCap.app"
trap 'rm -rf "$WORK"' EXIT

# Debug symbols embed the build machine's absolute paths (home folder, account email in a
# cloud-synced path). Strip them so the public binary carries no personal info.
echo "→ Stripping debug symbols (paths, no personal info)"
for BIN in "$APP/Contents/MacOS/QuickCap" "$APP/Contents/XPCServices/QuickCapOCR.xpc/Contents/MacOS/QuickCapOCR"; do
    /usr/bin/strip -S -x "$BIN" 2>/dev/null
    if /usr/bin/grep -q -a -F -e "/Users/" "$BIN"; then
        echo "✗ Release binary $(basename "$BIN") still contains a user path — not shipping it." >&2
        exit 1
    fi
done

echo "→ Re-signing with ad-hoc identity (no personal info)"
find "$APP" -name '._*' -delete 2>/dev/null || true
/usr/bin/codesign --remove-signature "$APP" 2>/dev/null || true
# Sparkle 里的小程序要从里往外一个个签，最后签整个 app
SPK="$APP/Contents/Frameworks/Sparkle.framework/Versions/B"
for x in "$SPK/XPCServices/Installer.xpc" "$SPK/XPCServices/Downloader.xpc" "$SPK/Autoupdate" "$SPK/Updater.app" \
         "$APP/Contents/Frameworks/Sparkle.framework" "$APP/Contents/XPCServices/QuickCapOCR.xpc"; do
    /usr/bin/codesign --force --options runtime --sign - "$x"
done
/usr/bin/codesign --force --sign - "$APP"
if ! /usr/bin/codesign --verify --deep --strict "$APP"; then
    echo "✗ Ad-hoc signature failed verification — refusing to package." >&2
    exit 1
fi
if /usr/bin/codesign -dvv "$APP" 2>&1 | /usr/bin/grep -q '^Authority='; then
    echo "✗ Release binary still carries a certificate chain — not shipping it." >&2
    exit 1
fi

DIST="dist"
mkdir -p "$DIST"

ZIP="$DIST/QuickCap-${VERSION}.app.zip"
rm -f "$ZIP"
echo "→ Zipping → $ZIP"
# ditto keeps the code signature intact; plain zip makes macOS call the app "damaged"
/usr/bin/ditto -c -k --norsrc --noextattr --keepParent "$APP" "$ZIP"

# 软件更新：用钥匙串里的私钥签 zip，写 appcast.xml（app 从 GitHub 仓库 main 分支读它）
# 发版说明：NOTES=某个 .md 文件（可选），会显示在更新窗口里
SPARKLE_BIN=".build/artifacts/sparkle/Sparkle/bin"
BUILD=$(/usr/libexec/PlistBuddy -c "Print CFBundleVersion" Resources/Info.plist)
echo "→ Signing update + writing appcast.xml"
SIG=$("$SPARKLE_BIN/sign_update" --account io.github.aaronkhoolb.QuickCap "$ZIP")
VERSION="$VERSION" BUILD="$BUILD" SIG="$SIG" NOTES="${NOTES:-}" /usr/bin/python3 - <<'PY'
import os, email.utils, html
v, b, sig = os.environ["VERSION"], os.environ["BUILD"], os.environ["SIG"]
notes = ""
if os.environ["NOTES"]:
    notes = open(os.environ["NOTES"], encoding="utf-8").read().replace("]]>", "]]&gt;")
url = f"https://github.com/AaronKhoolb/QuickCap/releases/download/v{v}/QuickCap-{v}.app.zip"
desc = f'\n      <description sparkle:format="markdown"><![CDATA[{notes}]]></description>' if notes else ""
xml = f"""<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:sparkle="http://www.andymatuschak.org/xml-namespaces/sparkle">
  <channel>
    <title>QuickCap</title>
    <item>
      <title>QuickCap {html.escape(v)}</title>
      <pubDate>{email.utils.formatdate(localtime=False, usegmt=True)}</pubDate>
      <sparkle:version>{html.escape(b)}</sparkle:version>
      <sparkle:shortVersionString>{html.escape(v)}</sparkle:shortVersionString>
      <sparkle:minimumSystemVersion>26.0</sparkle:minimumSystemVersion>
      <link>https://github.com/AaronKhoolb/QuickCap/releases/tag/v{v}</link>{desc}
      <enclosure url="{url}" type="application/octet-stream" {sig} />
    </item>
  </channel>
</rss>
"""
open("appcast.xml", "w", encoding="utf-8").write(xml)
PY

DMG="$DIST/QuickCap-${VERSION}.dmg"
rm -f "$DMG"
STAGE=$(/usr/bin/mktemp -d "${TMPDIR:-/tmp}/quickcap-dmg.XXXXXX")
trap 'rm -rf "$STAGE" "$STAGE.dmg" "$WORK"' EXIT
/usr/bin/ditto "$APP" "$STAGE/QuickCap.app"
/bin/ln -s /Applications "$STAGE/Applications"
echo "→ Creating $DMG"
/usr/bin/hdiutil create -volname "QuickCap $VERSION" -srcfolder "$STAGE" -ov -format UDZO "$STAGE.dmg" >/dev/null
/usr/bin/ditto "$STAGE.dmg" "$DMG"

echo
echo "! 先把 zip 传到 GitHub Release v${VERSION}，再提交、推送 appcast.xml（顺序反了的话，用户会下载到 404）"
echo "✓ Release artifacts:"
ls -lh "$DIST" | /usr/bin/awk 'NR>1 {print "    " $9 "  (" $5 ")"}'
