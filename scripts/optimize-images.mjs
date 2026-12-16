#!/usr/bin/env node
/**
 * Convert source images to WebP for the static site.
 *
 *   node scripts/optimize-images.mjs public/foo.png public/bar.jpg
 *
 * Writes public/img/<name>.webp (max 1920 px wide, quality 80) and prints
 * the final dimensions, which go into the content files. Static export
 * disables next/image optimisation, so images are prepared here instead.
 */
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";

const sharp = createRequire(import.meta.url)("sharp");
const OUT_DIR = "public/img";
const MAX_WIDTH = 1920;

const files = process.argv.slice(2);
if (files.length === 0) {
  console.error("Usage: node scripts/optimize-images.mjs <image> [...]");
  process.exit(1);
}

fs.mkdirSync(OUT_DIR, { recursive: true });

for (const file of files) {
  const name = path.basename(file, path.extname(file));
  const out = path.join(OUT_DIR, `${name}.webp`);
  const info = await sharp(file)
    .resize({ width: MAX_WIDTH, withoutEnlargement: true })
    .webp({ quality: 80 })
    .toFile(out);
  const before = fs.statSync(file).size;
  console.log(
    `${out}  ${info.width}x${info.height}  ${(before / 1024).toFixed(0)} kB -> ${(info.size / 1024).toFixed(0)} kB`
  );
}
