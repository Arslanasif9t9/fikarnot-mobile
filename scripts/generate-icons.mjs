// Derives the whole native icon set from the official FikarNot logo at
// assets/branding/logo-fikarnot.png (the same source the web app uses).
//
// Run: npm run icons
//
// The logo is drawn on white, so every canvas is flattened to white rather
// than left transparent — a transparent PNG would let the launcher's own
// background show through the figure's white fill and turn it into a blob.

import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
const SOURCE = path.join(ROOT, 'assets', 'branding', 'logo-fikarnot.png');
const OUT = path.join(ROOT, 'assets', 'images');

const WHITE = '#FFFFFF';

/**
 * Logo centred on a white square of `size`, inset by `pad` px per side.
 *
 * The source PNG carries an uneven white margin plus a faint speck near the
 * bottom-right corner, so it is trimmed back to the mark itself before being
 * re-centred — without this the runner sits visibly high and left with dead
 * space beside it. The threshold has to clear the speck and the soft glow
 * around the figure; 12 leaves both in, 40 crops to the artwork itself.
 */
async function square(file, size, pad) {
  const inner = size - pad * 2;
  await sharp(SOURCE)
    .flatten({ background: WHITE })
    .trim({ background: WHITE, threshold: 40 })
    .resize(inner, inner, { fit: 'contain', background: WHITE })
    .extend({ top: pad, bottom: pad, left: pad, right: pad, background: WHITE })
    .png()
    .toFile(path.join(OUT, file));
  console.log('✓', file);
}

async function main() {
  await mkdir(OUT, { recursive: true });

  // Store/launcher icon — Android and iOS each crop to their own mask, so a
  // modest inset keeps the runner clear of rounded corners.
  await square('icon.png', 1024, 64);

  // Web favicon.
  await square('favicon.png', 96, 6);

  // In-app mark (BrandMark chip in headers) — kept small so a 32pt chip does
  // not decode the 1024px launcher icon on every screen.
  await square('logo-mark.png', 192, 8);

  // Splash: expo-splash-screen scales this down to `imageWidth`, so it only
  // has to be sharp, not padded — the plugin's backgroundColor fills the rest.
  await square('splash-icon.png', 512, 16);

  // Android adaptive icon. The launcher masks to a circle/squircle and may
  // crop the outer ~1/6 per side, so the mark sits inside the middle 66%.
  // Foreground is opaque white for the reason in the header note; the
  // separate background layer is what Android parallaxes against it.
  await square('android-icon-foreground.png', 1024, 200);

  await sharp({
    create: { width: 1024, height: 1024, channels: 3, background: WHITE },
  })
    .png()
    .toFile(path.join(OUT, 'android-icon-background.png'));
  console.log('✓ android-icon-background.png');

  console.log('\nIcons written to assets/images/');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
