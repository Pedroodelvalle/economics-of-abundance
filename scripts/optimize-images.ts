import { existsSync } from "node:fs";
import { mkdir, stat } from "node:fs/promises";
import sharp from "sharp";
import {
  type Art,
  art,
  captions,
  type ShareArt,
  sharingImage,
  sizesFor,
  variant,
} from "../src/lib/art";

const directory = "public/media";
await mkdir(directory, { recursive: true });
const names = Object.keys(art) as Art[];
let count = 0;
const updated = (await stat(import.meta.filename)).mtimeMs;
async function optimize(name: Art) {
  const image = `figures/${name}.png`;
  const source = existsSync(image)
    ? image
    : `src/assets/${name}.${name === "pedro" ? "jpg" : "webp"}`;
  const modified = Math.max((await stat(source)).mtimeMs, updated);
  const meta = await sharp(source).metadata();
  if (meta.width !== art[name][0] || meta.height !== art[name][1])
    throw new Error(`Update dimensions for ${name} (${meta.width}x${meta.height})`);
  for (const width of sizesFor(name)) {
    const file = `public${variant(name, width)}`;
    if (existsSync(file) && (await stat(file)).mtimeMs >= modified) continue;
    await sharp(source)
      .resize({ width })
      .webp({ quality: name === "cover" ? 89 : 82, effort: 4 })
      .toFile(file);
    count++;
  }
  if (Object.hasOwn(captions, name)) {
    const file = `public${sharingImage(name as ShareArt)}`;
    if (existsSync(file) && (await stat(file)).mtimeMs >= modified) return;
    await sharp(source).resize(1200, 630).jpeg({ quality: 87, mozjpeg: true }).toFile(file);
    count++;
  }
}
const queue = [...names];
await Promise.all(
  Array.from({ length: 4 }, async () => {
    for (let next = queue.pop(); next; next = queue.pop()) await optimize(next);
  }),
);
console.log(`${names.length} illustrations and portraits, ${count} new variants`);
