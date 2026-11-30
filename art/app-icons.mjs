/**
 * Cuts the app icon in the sizes Chrome asks for before it offers to install GuineaPing on an
 * Android phone or a computer: 192 and 512 pixels. (An iPhone uses the 180-pixel one, and a
 * browser tab the 32-pixel one; both were cut the same way.)
 *
 * Run from the project root, with the full-size original in place (art/source is not in git):
 *   node art/app-icons.mjs
 *
 * How: the original is a mint rounded square on white paper. The paper round the edge is cut
 * away, 68 pixels a side of the 1408, which is the cut the 180-pixel icon was made with, so every
 * size shows the same picture.
 */
import sharp from "sharp";

const SOURCE = "art/source/round2/app-icon.jpg";
const EDGE = 68;
const SIZES = [192, 512];

const { width, height } = await sharp(SOURCE).metadata();
if (width !== 1408 || height !== 1408) throw new Error(`${SOURCE} is ${width}×${height}, not the 1408×1408 this cut was measured on`);

for (const size of SIZES) {
  const file = `public/art/icons/app-icon-${size}.png`;
  await sharp(SOURCE)
    .extract({ left: EDGE, top: EDGE, width: width - 2 * EDGE, height: height - 2 * EDGE })
    .resize(size, size)
    .png({ compressionLevel: 9 })
    .toFile(file);
  console.log(`${file}: written`);
}
