// Pictures and video inside the text editor.
export const VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/quicktime'];

const isYouTubeHost = (host: string) => /^((www|m|music)\.)?(youtube\.com|youtube-nocookie\.com|youtu\.be)$/.test(host);

function parseUrl(url: string): URL | undefined {
  try {
    return new URL(url.trim());
  } catch {
    return undefined;
  }
}

export const isYouTube = (url: string) => isYouTubeHost(parseUrl(url)?.hostname ?? '');

export type YouTubeVideo = { id: string; start: number; isVertical: boolean };

/** Reads every kind of a YouTube link: watch, youtu.be, shorts, live, embed. */
export function parseYouTube(url: string): YouTubeVideo | undefined {
  const link = parseUrl(url);
  if (!link || !isYouTubeHost(link.hostname)) return undefined;
  const [first, second] = link.pathname.split('/').filter(Boolean);
  const isShort = link.hostname === 'youtu.be';
  const id = isShort ? first : ['shorts', 'live', 'embed', 'v'].includes(first) ? second : link.searchParams.get('v');
  if (!id || !/^[\w-]{11}$/.test(id)) return undefined;
  // «90», «90s», «1h2m3s»
  const time = link.searchParams.get('t') ?? link.searchParams.get('start') ?? '';
  const [, hours, minutes, seconds] = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/.exec(time) ?? [];
  const start = Number(hours ?? 0) * 3600 + Number(minutes ?? 0) * 60 + Number(seconds ?? 0);
  return { id, start, isVertical: first === 'shorts' };
}

/** Block with a player. The text goes to the site as it is, so the size is written in the block itself. */
export function createVideo(url: string): HTMLElement {
  const block = document.createElement('figure');
  block.className = 'editor-video';
  block.style.margin = '12px 0';
  const youTube = parseYouTube(url);
  if (youTube) {
    const frame = document.createElement('iframe');
    frame.src = `https://www.youtube-nocookie.com/embed/${youTube.id}${youTube.start ? `?start=${youTube.start}` : ''}`;
    frame.title = 'Відео YouTube';
    frame.allow = 'accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    // YouTube does not play a video without the address of the page
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.style.cssText = youTube.isVertical
      ? 'display: block; width: 100%; max-width: 320px; aspect-ratio: 9 / 16; border: 0'
      : 'display: block; width: 100%; aspect-ratio: 16 / 9; border: 0';
    block.append(frame);
  } else {
    const video = document.createElement('video');
    video.src = url;
    video.controls = true;
    video.playsInline = true;
    video.preload = 'metadata';
    video.style.cssText = 'display: block; width: 100%; max-height: 70vh';
    block.append(video);
  }
  return block;
}

export function createImage(url: string): HTMLImageElement {
  const image = document.createElement('img');
  image.src = url;
  image.alt = '';
  image.style.maxWidth = '100%';
  return image;
}

// Marks that live only in the editor and never get into the saved text
export const SELECTED = 'data-selected';
const EDITOR_UI = 'data-editor-ui';
/** Button of a video block: a press on a player does not reach the page, so it is always visible. */
export const REMOVE_VIDEO = 'data-remove-video';

/** Video blocks are not typed into and get a delete button. */
export function decorate(area: HTMLElement) {
  area.querySelectorAll<HTMLElement>('figure.editor-video').forEach((block) => {
    block.contentEditable = 'false';
    if (block.querySelector(`[${EDITOR_UI}]`)) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute(EDITOR_UI, '');
    button.setAttribute(REMOVE_VIDEO, '');
    button.textContent = 'Видалити відео';
    block.append(button);
  });
}

/** Text of the editor without its own marks. */
export function serialize(area: HTMLElement): string {
  const copy = area.cloneNode(true) as HTMLElement;
  copy.querySelectorAll(`[${EDITOR_UI}]`).forEach((element) => element.remove());
  copy.querySelectorAll(`[${SELECTED}]`).forEach((element) => element.removeAttribute(SELECTED));
  copy.querySelectorAll('[contenteditable]').forEach((element) => element.removeAttribute('contenteditable'));
  return copy.innerHTML;
}
