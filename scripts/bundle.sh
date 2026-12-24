#!/bin/bash
# 编译并打包成 build/QuickCap.app
#
# 签名：优先用钥匙串里的 "Apple Development" 证书，也可以用环境变量
# QUICKCAP_SIGN_IDENTITY 指定。找不到证书时退回临时签名（adhoc）。
# 临时签名每次编译都会变，系统会把新版本当成另一个 app，屏幕录制权限需要重新授权。
set -euo pipefail
cd "$(dirname "$0")/.."

CONFIG="${1:-release}"
# 项目放在 Google Drive 里时，Drive 会把编译时删了又建的 QuickCap.dSYM 当成冲突，
# 留下一个空文件和 "QuickCap 2.dSYM"，下一次生成 dSYM 就报 "Not a directory"。先清掉
PRODUCTS=".build/out/Products/$( [ "$CONFIG" = release ] && echo Release || echo Debug )"
# 编号可能是 2、3……；QuickCap.dSYM 本来该是文件夹，变成普通文件（空的或不空的）也是被 Drive 弄坏了
for stale in "$PRODUCTS"/QuickCap\ *.dSYM; do [ -e "$stale" ] && rm -rf -- "$stale"; done
if [ -e "$PRODUCTS/QuickCap.dSYM" ] && [ ! -d "$PRODUCTS/QuickCap.dSYM" ]; then rm -f -- "$PRODUCTS/QuickCap.dSYM"; fi
swift build -c "$CONFIG"
BIN="$(swift build -c "$CONFIG" --show-bin-path)/QuickCap"

# 在 Drive 外面组装、签名：项目在 Google Drive 里，Drive 会随时给 .xpc 这类包文件夹补上 FinderInfo，
# codesign 会报 "resource fork, Finder information, or similar detritus not allowed"。签好再复制回 build/
OUT="build/QuickCap.app"
WORK=$(/usr/bin/mktemp -d "${TMPDIR:-/tmp}/quickcap-bundle.XXXXXX")
trap 'rm -rf "$WORK"' EXIT
APP="$WORK/QuickCap.app"
mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources"
cp "$BIN" "$APP/Contents/MacOS/QuickCap"
cp Resources/Info.plist "$APP/Contents/Info.plist"
cp Resources/AppIcon.icns "$APP/Contents/Resources/AppIcon.icns"

# 文字识别服务（识别模型被系统清掉后，服务自己退出换进程，不用重开 QuickCap）
XPC="$APP/Contents/XPCServices/QuickCapOCR.xpc"
mkdir -p "$XPC/Contents/MacOS"
cp "$(dirname "$BIN")/QuickCapOCR" "$XPC/Contents/MacOS/QuickCapOCR"
cp Resources/OCRService/Info.plist "$XPC/Contents/Info.plist"
# 版本号跟着主程序
for key in CFBundleShortVersionString CFBundleVersion; do
    v=$(/usr/libexec/PlistBuddy -c "Print $key" Resources/Info.plist)
    /usr/libexec/PlistBuddy -c "Set $key $v" "$XPC/Contents/Info.plist"
done

# Sparkle（软件更新）：放进 Contents/Frameworks
FW="$APP/Contents/Frameworks"
mkdir -p "$FW"
/usr/bin/ditto "$(dirname "$BIN")/Sparkle.framework" "$FW/Sparkle.framework"

xattr -cr "$APP"

# Sparkle.framework 里面的 XPC 服务、Autoupdate、Updater.app 要从里往外一个个签（不能用 --deep）
sign_sparkle() {
    local S="$FW/Sparkle.framework/Versions/B"
    for x in "$S/XPCServices/Installer.xpc" "$S/XPCServices/Downloader.xpc" "$S/Autoupdate" "$S/Updater.app" "$FW/Sparkle.framework"; do
        [ -e "$x" ] && codesign --force --options runtime --sign "$1" "$x" >/dev/null
    done
}

IDENTITY="${QUICKCAP_SIGN_IDENTITY:-}"
if [ -z "$IDENTITY" ]; then
    IDENTITY="$(security find-identity -v -p codesigning 2>/dev/null \
        | awk -F'"' '/Apple Development/ { print $2; exit }')"
fi
if [ -n "$IDENTITY" ]; then
    # 先签里面的（Sparkle 里的小程序、服务），再签外面的 app
    sign_sparkle "$IDENTITY"
    codesign --force --sign "$IDENTITY" "$XPC" >/dev/null
    codesign --force --sign "$IDENTITY" "$APP" >/dev/null
    echo "signed with: $IDENTITY" >&2
else
    sign_sparkle -
    codesign --force --sign - "$XPC" >/dev/null
    codesign --force --sign - "$APP" >/dev/null
    echo "warning: 没找到开发者证书，使用临时签名，每次编译后都要重新授权屏幕录制" >&2
fi
mkdir -p build
rm -rf "$OUT"
/usr/bin/ditto "$APP" "$OUT"
echo "$OUT"
