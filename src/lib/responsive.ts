export type SrcsetImage = {
  src: string;
  full: string;
  width: number;
  height: number;
};

/** Candidate display widths for responsive images (CSS px). */
const SRC_SET_WIDTHS = [320, 480, 640, 800, 1024, 1280, 1600, 1920];

const WIDTH_PARAM = /w=\d+&h=\d+/;

/**
 * Build a `srcset` from an image's existing width variants. Only remote
 * (Unsplash and ImageKit) images have query-controlled crops; local files
 * ship a single resolution and get no srcset. Heights scale to keep the
 * crop's aspect.
 */
export function srcsetFor(entry: SrcsetImage, imagekitEndpoint: string): string | undefined {
  if (!/^https?:/.test(entry.src)) return undefined;

  const fullW = parseWidthParam(entry.full);
  const maxW = fullW || entry.width;
  const aspect = entry.height / entry.width;

  const widths = SRC_SET_WIDTHS.filter((w) => w <= maxW);
  widths.push(entry.width);
  widths.push(maxW);

  const unique = [...new Set(widths)].sort((a, b) => a - b);

  if (entry.src.startsWith(imagekitEndpoint)) {
    const base = entry.src.split('?')[0]; // drop any pasted ?updatedAt
    return unique
      .map((w) => `${base}?tr=w-${w},h-${Math.round(w * aspect)},q-auto ${w}w`)
      .join(', ');
  }

  return unique
    .map((w) => {
      const h = Math.round(w * aspect);
      return `${entry.src.replace(WIDTH_PARAM, `w=${w}&h=${h}`)} ${w}w`;
    })
    .join(', ');
}

/** Read the width out of a URL like Unsplash (`w=`) or ImageKit (`tr=w-`) serves. */
function parseWidthParam(url: string): number {
  const match = url.match(/w[=-](\d+)/);
  return match ? Number(match[1]) : 0;
}
