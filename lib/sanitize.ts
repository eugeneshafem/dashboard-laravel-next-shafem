// Cleans HTML typed in the «Код» tab before it is shown. BACKEND: the server must clean it as well.
const FORBIDDEN = 'script, style, object, embed, link, meta, base, form, input, button, textarea, select, svg, math';

export function isSafeUrl(url: string): boolean {
  return /^(https?:|mailto:|tel:|\/(?!\/)|#)/i.test(url.trim());
}

export function sanitizeHtml(html: string): string {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  doc.body.querySelectorAll(FORBIDDEN).forEach((el) => el.remove());
  doc.body.querySelectorAll('*').forEach((el) => {
    for (const { name, value } of [...el.attributes]) {
      const isUrl = name === 'href' || name === 'src';
      // Loaded photos and videos have a temporary address until the server gives a real one
      const isLoaded = name === 'src' && value.startsWith('blob:') && el.matches('img, video');
      if (name.startsWith('on') || name === 'srcdoc' || (isUrl && !isLoaded && !isSafeUrl(value))) {
        el.removeAttribute(name);
      }
    }
  });
  return doc.body.innerHTML;
}
