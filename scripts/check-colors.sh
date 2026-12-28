#!/bin/sh
# Цвета и шрифты — только в tailwind.config.ts (next-js-front-end-skills.md §3.4, §3.5).
# Ищет коды цветов и имена шрифтов в app/, components/, lib/, config/. Исправлять: добавить цвет в конфиг и писать имя (text-plum, theme('colors.plum.DEFAULT')).
cd "$(dirname "$0")/.."
HEX='#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3})([^0-9a-zA-Z_-]|$)'
fail=0

# TSX/TS: классы [#…], строки '#…' / "#…" (style, пропсы). themeColor / theme_color / background_color (манифест, viewport) — можно.
files=$(find app components lib config hooks -type f \( -name '*.tsx' -o -name '*.ts' \) 2>/dev/null)
if [ -n "$files" ]; then
  out=$(grep -nHE "(\[|['\"\`]|: ?)$HEX" $files | grep -vE 'themeColor|theme_color|background_color')
  if [ -n "$out" ]; then
    echo "✗ Код цвета вне конфига (компоненты). Добавьте цвет в tailwind.config.ts и пишите его имя:"
    echo "$out" | cut -c1-200 | head -20
    fail=1
  fi
fi

# CSS: коды цветов в значениях свойств и имена шрифтов (шрифты подключает next/font).
css=$(find app components -type f -name '*.css' 2>/dev/null)
if [ -n "$css" ]; then
  out=$(awk -v hex="$HEX" '
    /;/ && $0 ~ ("[:,( ]" hex) { print FILENAME ":" FNR ": " $0 }
    /font-family:/ && !/theme\(/ && !/var\(/ && !/inherit/ { print FILENAME ":" FNR ": " $0 " ← шрифт: font-primary / theme(fontFamily.primary)" }
  ' $css)
  if [ -n "$out" ]; then
    echo "✗ В CSS цвет или шрифт вписан напрямую. Нужно theme('colors.имя.DEFAULT') / @apply:"
    echo "$out" | cut -c1-200 | head -20
    fail=1
  fi
fi

[ $fail -eq 0 ] && echo "✓ Цвета и шрифты — только из конфига"
exit $fail
