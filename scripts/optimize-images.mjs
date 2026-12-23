import { mkdir, readdir } from 'node:fs/promises';
import { join, basename } from 'node:path';
import sharp from 'sharp';

const ROOT = new URL('..', import.meta.url).pathname;

const LOGO_INPUT = join(ROOT, 'assets', 'logos', 'Logo.png');
const LOGO_OUTPUT = join(ROOT, 'assets', 'logos', 'Logo.webp');
const LOGO_OUTPUT_DIR = join(ROOT, 'assets', 'logos', 'optimized');

const AUTHORITY_INPUT_DIR = join(ROOT, 'assets', 'images', 'authorities');
const AUTHORITY_OUTPUT_DIR = join(ROOT, 'assets', 'images', 'authorities', 'ticker');

const LOGO_WIDTHS = [320, 640, 960];
const AUTHORITY_HEIGHT = 70;

async function optimizeLogo() {
  await mkdir(LOGO_OUTPUT_DIR, { recursive: true });

  await sharp(LOGO_INPUT)
    .webp({ quality: 72, effort: 6 })
    .toFile(LOGO_OUTPUT);
  console.log(`logo: ${basename(LOGO_OUTPUT)}`);

  for (const width of LOGO_WIDTHS) {
    const output = join(LOGO_OUTPUT_DIR, `Logo-${width}.webp`);
    await sharp(LOGO_INPUT)
      .resize({ width, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 72, effort: 6 })
      .toFile(output);
    console.log(`logo: ${basename(output)}`);
  }
}

async function optimizeAuthorityTickerImages() {
  await mkdir(AUTHORITY_OUTPUT_DIR, { recursive: true });
  const files = await readdir(AUTHORITY_INPUT_DIR, { withFileTypes: true });

  for (const entry of files) {
    if (!entry.isFile() || !entry.name.endsWith('.webp')) {
      continue;
    }

    const input = join(AUTHORITY_INPUT_DIR, entry.name);
    const output = join(AUTHORITY_OUTPUT_DIR, entry.name);

    await sharp(input)
      .resize({ height: AUTHORITY_HEIGHT, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 58, effort: 6 })
      .toFile(output);

    console.log(`ticker: ${entry.name}`);
  }
}

async function optimizeEventArtwork() {
  const eventImages = [
    { input: 'iep dido harding', output: 'iep-fellows-lecture-2027.webp' },
    { input: 'juniper', output: 'juniper-apprenticeship-awards-2027.webp' }
  ];

  for (const image of eventImages) {
    const input = join(ROOT, 'assets', 'images', 'news-events', image.input);
    const output = join(ROOT, 'assets', 'images', 'news-events', image.output);
    await sharp(input)
      .rotate()
      .webp({ quality: 82, effort: 6 })
      .toFile(output);
    console.log(`event artwork: ${image.output}`);
  }
}

async function main() {
  await optimizeLogo();
  await optimizeAuthorityTickerImages();
  await optimizeEventArtwork();
  console.log('Image optimization complete.');
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
