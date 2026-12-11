// Generates the PWA / favicon icon set from one SVG mark.
// Run: node scripts/generate-icons.mjs   (re-run after changing the mark)
import { writeFile } from "node:fs/promises";
import sharp from "sharp";

const BRAND = "#0f7f73";

/** House outline with a check mark: "verified room". `pad` = safe-zone inset (0–1). */
function mark({ size = 512, pad = 0.18, radius = 0.22, bg = BRAND } = {}) {
  const s = size;
  const inner = s * (1 - pad * 2);
  const o = s * pad;
  const u = inner / 100; // 100-unit grid inside the safe zone
  const p = (x, y) => `${(o + x * u).toFixed(2)},${(o + y * u).toFixed(2)}`;
  const stroke = (9 * u).toFixed(2);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 ${s} ${s}">
  <rect width="${s}" height="${s}" rx="${(s * radius).toFixed(2)}" fill="${bg}"/>
  <path d="M${p(10, 46)} L${p(50, 12)} L${p(90, 46)} M${p(20, 38)} L${p(20, 88)} L${p(80, 88)} L${p(80, 38)}"
    fill="none" stroke="#fff" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M${p(35, 62)} L${p(46, 73)} L${p(67, 52)}"
    fill="none" stroke="#fff" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;
}

const png = (svg, size, out) => sharp(Buffer.from(svg)).resize(size, size).png().toFile(out);

await writeFile("src/app/icon.svg", mark({ size: 64, pad: 0.16, radius: 0.24 }));
await png(mark({ pad: 0.16 }), 192, "public/icons/app/icon-192.png");
await png(mark({ pad: 0.16 }), 512, "public/icons/app/icon-512.png");
// Maskable: full-bleed background, artwork inside the 80% safe zone.
await png(mark({ pad: 0.26, radius: 0 }), 512, "public/icons/app/maskable-512.png");
// iOS home screen applies its own mask: full-bleed square.
await png(mark({ pad: 0.2, radius: 0 }), 180, "src/app/apple-icon.png");
console.log("icons written");
