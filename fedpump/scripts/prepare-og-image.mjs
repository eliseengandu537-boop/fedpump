import fs from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { createCanvas, loadImage, GlobalFonts } from '@napi-rs/canvas';

// Build the 1200x630 social share image (WhatsApp, Facebook, LinkedIn, X) from existing site assets.
// JPEG is used because some link-preview crawlers still ignore WebP.
const asset = name => fileURLToPath(new URL(`../dist/assets/${name}`, import.meta.url));
GlobalFonts.registerFromPath(asset('manrope-latin.woff2'), 'Manrope');
GlobalFonts.registerFromPath(asset('dm-sans-latin.woff2'), 'DM Sans');

const width = 1200;
const height = 630;
const canvas = createCanvas(width, height);
const context = canvas.getContext('2d');

context.fillStyle = '#0b1c2c';
context.fillRect(0, 0, width, height);

// Workshop photo, cover-cropped to the right two thirds.
const photo = await loadImage(asset('workshop-hero.webp'));
const photoLeft = 380;
const scale = Math.max((width - photoLeft) / photo.width, height / photo.height);
const drawWidth = photo.width * scale;
const drawHeight = photo.height * scale;
context.globalAlpha = 0.85;
context.drawImage(photo, photoLeft + (width - photoLeft - drawWidth) / 2, (height - drawHeight) / 2, drawWidth, drawHeight);
context.globalAlpha = 1;

const fade = context.createLinearGradient(0, 0, width, 0);
fade.addColorStop(0.28, '#0b1c2c');
fade.addColorStop(0.55, '#0b1c2cc8');
fade.addColorStop(1, '#0b1c2c26');
context.fillStyle = fade;
context.fillRect(0, 0, width, height);

const logo = await loadImage(asset('fedpump-logo-white.png'));
context.drawImage(logo, 72, 58, 129, 92);

context.fillStyle = '#edb771';
context.fillRect(72, 214, 34, 3);
context.font = '600 17px "DM Sans"';
context.letterSpacing = '3px';
context.fillStyle = '#d7c5aa';
context.fillText('ENGINEERING WORKSHOP · SINCE 1991', 122, 222);

context.letterSpacing = '-2px';
context.font = '700 66px Manrope';
context.fillStyle = '#ffffff';
context.fillText('Pump repairs &', 68, 318);
context.fillText('refurbishment', 68, 392);
context.fillStyle = '#edb771';
context.fillText('in Boksburg.', 68, 466);

context.letterSpacing = '0px';
context.font = '500 24px "DM Sans"';
context.fillStyle = '#c5ccd1';
context.fillText('Open 24 hours · 060 532 4233 · fedpump.com', 72, 548);

await fs.writeFile(new URL('../dist/assets/og-image.jpg', import.meta.url), await canvas.encode('jpeg', 86));
console.log('Prepared dist/assets/og-image.jpg (1200x630) for social link previews.');
