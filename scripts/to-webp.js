// Переводит растровые картинки из public/ в WebP: npm run images
// PNG и JPG рядом с готовым .webp удаляются (оригиналы держите вне проекта, например в исходниках из Figma).
// Фавиконки (public/favicons, app/icon.*) не трогаем: браузерам нужен PNG/SVG/ICO.
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const ROOT = path.join(__dirname, '..', 'public');
const QUALITY = 82; // фото: на глаз без потерь, вес в 3–5 раз меньше

const walk = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === 'favicons' ? [] : walk(p);
    return /\.(png|jpe?g)$/i.test(e.name) ? [p] : [];
  });

(async () => {
  let before = 0;
  let after = 0;
  for (const file of walk(ROOT)) {
    const out = file.replace(/\.(png|jpe?g)$/i, '.webp');
    await sharp(file).webp({ quality: QUALITY, alphaQuality: 100, effort: 6 }).toFile(out);
    const a = fs.statSync(file).size;
    const b = fs.statSync(out).size;
    before += a;
    after += b;
    fs.unlinkSync(file);
    console.log(`${path.relative(ROOT, file)}: ${Math.round(a / 1024)} → ${Math.round(b / 1024)} КБ`);
  }
  console.log(`Итого: ${Math.round(before / 1024)} → ${Math.round(after / 1024)} КБ`);
})();
