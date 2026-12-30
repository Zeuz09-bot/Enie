import fs from "fs";
import path from "path";
import sharp from "sharp";

const OUT_DIR = path.resolve(process.cwd(), "public/images/hero");
fs.mkdirSync(OUT_DIR, { recursive: true });

/**
 * Adaptive border-seeded flood-fill + small-gap removal for studio portraits.
 * Tracks local background RGB smoothly while stopping at strong color/edge changes.
 * Works strictly on copies; originals in /Products are never modified.
 */
async function removeStudioBg({ src, dest, globalTol = 42, stepTol = 12, darkMode = false, cleanupInnerGaps = false }) {
  const { data, info } = await sharp(src)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;
  const idx = (x, y) => (y * width + x) * channels;

  // Measure background color along top, left, and right borders
  const borderDist = (x1, y1, x2, y2) => {
    const a = idx(x1, y1);
    const b = idx(x2, y2);
    return Math.hypot(data[a] - data[b], data[a + 1] - data[b + 1], data[a + 2] - data[b + 2]);
  };

  // Sample median top-row RGB as anchor
  const samples = [];
  for (let x = 0; x < width; x += 10) {
    const i = idx(x, 2);
    samples.push([data[i], data[i + 1], data[i + 2]]);
  }
  const med = (arr) => {
    const s = [...arr].sort((a, b) => a - b);
    return s[Math.floor(s.length / 2)];
  };
  const anchorR = med(samples.map((s) => s[0]));
  const anchorG = med(samples.map((s) => s[1]));
  const anchorB = med(samples.map((s) => s[2]));

  const distToAnchor = (x, y) => {
    const i = idx(x, y);
    return Math.hypot(data[i] - anchorR, data[i + 1] - anchorG, data[i + 2] - anchorB);
  };

  const bgMask = new Uint8Array(width * height);
  const visited = new Uint8Array(width * height);
  const queue = new Int32Array(width * height * 2);
  let head = 0;
  let tail = 0;

  const seed = (x, y) => {
    const p = y * width + x;
    if (visited[p]) return;
    if (distToAnchor(x, y) <= globalTol) {
      visited[p] = 1;
      bgMask[p] = 1;
      queue[tail++] = x;
      queue[tail++] = y;
    }
  };

  for (let x = 0; x < width; x++) seed(x, 0);
  for (let y = 0; y < height; y++) {
    seed(0, y);
    seed(width - 1, y);
  }
  // Seed lower corners too (wait: avoid bottom-center where pants/legs touch bottom)
  for (let x = 0; x < Math.floor(width * 0.14); x++) seed(x, height - 1);
  for (let x = Math.floor(width * 0.86); x < width; x++) seed(x, height - 1);

  const dx = [-1, 1, 0, 0];
  const dy = [0, 0, -1, 1];

  while (head < tail) {
    const x = queue[head++];
    const y = queue[head++];
    for (let k = 0; k < 4; k++) {
      const nx = x + dx[k];
      const ny = y + dy[k];
      if (nx < 0 || nx >= width || ny < 0 || ny >= height) continue;
      const np = ny * width + nx;
      if (visited[np]) continue;

      const dStep = borderDist(x, y, nx, ny);
      const dAnchor = distToAnchor(nx, ny);
      const ni = idx(nx, ny);
      const sat =
        Math.max(data[ni], data[ni + 1], data[ni + 2]) -
        Math.min(data[ni], data[ni + 1], data[ni + 2]);

      const maxSat = darkMode ? 18 : 24;
      if (dAnchor <= globalTol && dStep <= stepTol && sat <= maxSat) {
        visited[np] = 1;
        bgMask[np] = 1;
        queue[tail++] = nx;
        queue[tail++] = ny;
      }
    }
  }

  // Optional: remove enclosed small bright-gray triangles between arm and torso
  if (cleanupInnerGaps) {
    for (let y = Math.floor(height * 0.35); y < height; y++) {
      for (let x = 0; x < width; x++) {
        const p = y * width + x;
        if (bgMask[p]) continue;
        const i = idx(x, y);
        const r = data[i], g = data[i + 1], b = data[i + 2];
        const sat = Math.max(r, g, b) - Math.min(r, g, b);
        const lum = (r + g + b) / 3;
        if (sat <= 12 && Math.abs(lum - (anchorR + anchorG + anchorB) / 3) <= 18 && distToAnchor(x, y) <= 22) {
          // Verify pixel is not inside the head/face area
          if (y > Math.floor(height * 0.45)) {
            bgMask[p] = 1;
          }
        }
      }
    }
  }

  // Soft 2px edge feathering & subtle halo decontamination
  const out = Buffer.from(data);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const p = y * width + x;
      const i = idx(x, y);
      if (bgMask[p]) {
        out[i + 3] = 0;
        continue;
      }
      let bgNeighbors = 0;
      for (let oy = -2; oy <= 2; oy++) {
        for (let ox = -2; ox <= 2; ox++) {
          const nx = x + ox, ny = y + oy;
          if (nx >= 0 && nx < width && ny >= 0 && ny < height && bgMask[ny * width + nx]) {
            bgNeighbors++;
          }
        }
      }
      if (bgNeighbors > 0) {
        const alpha = Math.max(0, Math.min(255, Math.round(255 - bgNeighbors * 16)));
        out[i + 3] = alpha;
        // Slightly pull edge pixels away from light gray background halo
        if (!darkMode && alpha < 235) {
          out[i] = Math.max(0, Math.round(out[i] * 0.85));
          out[i + 1] = Math.max(0, Math.round(out[i + 1] * 0.85));
          out[i + 2] = Math.max(0, Math.round(out[i + 2] * 0.85));
        }
      }
    }
  }

  await sharp(out, { raw: { width, height, channels } })
    .resize({ width: 900, withoutEnlargement: true })
    .webp({ quality: 92, alphaQuality: 95 })
    .toFile(dest);

  console.log(`Saved ${path.basename(dest)} (anchor rgb(${anchorR},${anchorG},${anchorB}))`);
}

// 1. Center: Male model wearing Black ENIÈ Beyond Ordinary Tee (clean off-white bg)
await removeStudioBg({
  src: "Products/IMG-20261229-WA0000.jpg",
  dest: "public/images/hero/hero-male-black-tee.webp",
  globalTol: 36,
  stepTol: 14,
  cleanupInnerGaps: true,
});

// 2. Left: Female model wearing Black/Green trim ENIÈ Ribbed Tank (smooth light gray bg)
await removeStudioBg({
  src: "Products/IMG-20261229-WA0005.jpg",
  dest: "public/images/hero/hero-female-tank.webp",
  globalTol: 48,
  stepTol: 16,
  cleanupInnerGaps: true,
});

// 3. Right: Female model wearing Black ENIÈ Beyond Ordinary Tee (smooth dark gray bg)
await removeStudioBg({
  src: "Products/IMG-20261229-WA0001.jpg",
  dest: "public/images/hero/hero-female-black-tee.webp",
  globalTol: 42,
  stepTol: 12,
  darkMode: true,
  cleanupInnerGaps: false,
});

// Generate dark-bg previews
for (const name of ["hero-male-black-tee", "hero-female-tank", "hero-female-black-tee"]) {
  await sharp({
    create: { width: 900, height: 1200, channels: 4, background: { r: 20, g: 20, b: 20, alpha: 1 } },
  })
    .composite([{ input: `public/images/hero/${name}.webp`, gravity: "south" }])
    .png()
    .toFile(`public/images/hero/_preview-${name}.png`);
}
console.log("Previews ready");
