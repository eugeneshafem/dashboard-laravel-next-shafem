#!/bin/sh
# Ловит правила, которые Tailwind молча выкинул при сборке (запускать после next build).
cd "$(dirname "$0")/.."
css=$(find .next/static -name '*.css' 2>/dev/null)
[ -n "$css" ] || { echo "✗ Собранный CSS не найден: сначала npm run build"; exit 1; }
# theme() с цветом-объектом не раскрывается, и правило пропадает целиком.
if grep -l "theme(" $css >/dev/null 2>&1; then
  echo "✗ В собранном CSS остался theme(): правило сломано. У цвета-объекта нужен .DEFAULT: theme('colors.x.DEFAULT')."
  grep -ho "[^}]*theme([^}]*" $css | head -3
  exit 1
fi
echo "✓ CSS собран, выпавших правил нет"
