#!/bin/sh
# Картинки — только WebP (next-js-front-end-skills.md §8). Перевести: npm run images
# Иконки сайта (app/icon.*, app/apple-icon.*, public/favicons/) — исключение: браузерам нужен PNG/SVG/ICO.
cd "$(dirname "$0")/.."
bad=$(find public -type f \( -iname '*.png' -o -iname '*.jpg' -o -iname '*.jpeg' \) ! -path 'public/favicons/*' 2>/dev/null)
if [ -n "$bad" ]; then
  echo "✗ В public/ есть PNG/JPG — переведите в WebP командой npm run images:"
  echo "$bad"
  exit 1
fi
if grep -rnE "['\"/][^'\" ]+\.(png|jpe?g)['\"]" app components config lib hooks --include='*.ts' --include='*.tsx' --include='*.css' 2>/dev/null | grep -v -e favicons -e 'app/icon' -e 'apple-icon'; then
  echo "✗ В коде остались ссылки на PNG/JPG — замените на .webp"
  exit 1
fi
echo "✓ Картинки в WebP"
