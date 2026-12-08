// Makes public/og-image.gif, the site's animated link preview: "Ka Thas" is
// written left to right, then the seedling grows and sways.
// Run with `node scripts/og-gif.mjs` after changing the title image.
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const W = 1200;
const H = 630;

// As PNG: the SVG renderer can't read webp.
const title = await sharp(`${ROOT}src/assets/images/ka-thas-title.webp`).png().toBuffer();
const TW = 1773; // title image size
const TH = 479;
const SCALE = 0.525;
const X = (W - TW * SCALE) / 2;
const Y = (H - TH * SCALE) / 2;
const SPLIT = 1430; // where the letters end and the seedling starts, in title pixels
const PIVOT = [1560, 465]; // the seedling's foot
const href = `data:image/png;base64,${title.toString("base64")}`;

const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

// One frame: how far the letters are written (0-1), how far the seedling has
// grown (0-1), its tilt in degrees, and the title's opacity.
function frame(write, grow, tilt, opacity = 1) {
  const edge = write * (SPLIT + 60);
  const top = TH - grow * (TH + 40);
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}">
  <defs>
    <radialGradient id="g" cx="0" cy="0" r="0.9"><stop offset="0" stop-color="#9fe3cf"/><stop offset="1" stop-color="#9fe3cf" stop-opacity="0"/></radialGradient>
    <radialGradient id="y" cx="1" cy="0" r="0.6"><stop offset="0" stop-color="#eeffc8"/><stop offset="1" stop-color="#eeffc8" stop-opacity="0"/></radialGradient>
    <radialGradient id="p" cx="1" cy="1" r="0.7"><stop offset="0" stop-color="#f6e2cf"/><stop offset="1" stop-color="#f6e2cf" stop-opacity="0"/></radialGradient>
    <linearGradient id="pen" gradientUnits="userSpaceOnUse" x1="${edge - 60}" x2="${edge}" y1="0" y2="0">
      <stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
    <mask id="letters" maskUnits="userSpaceOnUse" x="0" y="0" width="${TW}" height="${TH}">
      <rect width="${SPLIT}" height="${TH}" fill="url(#pen)"/>
    </mask>
    <clipPath id="seed"><rect x="${SPLIT}" y="${top}" width="${TW - SPLIT}" height="${TH + 40}"/></clipPath>
  </defs>
  <rect width="${W}" height="${H}" fill="#f1fff8"/>
  <rect width="${W}" height="${H}" fill="url(#g)"/>
  <rect width="${W}" height="${H}" fill="url(#y)"/>
  <rect width="${W}" height="${H}" fill="url(#p)"/>
  <g transform="translate(${X} ${Y}) scale(${SCALE})" opacity="${opacity}">
    <image xlink:href="${href}" width="${TW}" height="${TH}" mask="url(#letters)"/>
    <g transform="rotate(${tilt} ${PIVOT[0]} ${PIVOT[1]})">
      <image xlink:href="${href}" width="${TW}" height="${TH}" clip-path="url(#seed)"/>
    </g>
  </g>
</svg>`;
}

const frames = [];
const add = (delay, ...args) => frames.push({ svg: frame(...args), delay });

// Starts on the finished title: apps that show only the first frame (iMessage, X) get that.
add(2400, 1, 1, 0);
for (let i = 1; i <= 6; i++) add(60, 1, 1, 0, 1 - i / 6);
add(400, 0, 0, 0);
for (let i = 1; i <= 18; i++) add(70, ease(i / 18), 0, 0);
for (let i = 1; i <= 9; i++) add(70, 1, ease(i / 9), 0);
for (let i = 1; i < 30; i++) add(70, 1, 1, 5 * Math.sin((i / 30) * 4 * Math.PI) * (1 - i / 36));

// Frames stacked into one tall image, cut into pages by pageHeight.
const raw = Buffer.concat(await Promise.all(frames.map((f) => sharp(Buffer.from(f.svg)).ensureAlpha().raw().toBuffer())));
await sharp(raw, { raw: { width: W, height: H * frames.length, channels: 4, pageHeight: H } })
  .gif({ delay: frames.map((f) => f.delay), loop: 0, effort: 10, dither: 0.6, interFrameMaxError: 4 })
  .toFile(`${ROOT}public/og-image.gif`);
console.log(`og-image.gif: ${frames.length} frames`);
