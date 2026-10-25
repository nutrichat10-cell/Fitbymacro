const fs = require('fs');
const zlib = require('zlib');

const inputPath = 'public/assets/aistudio/_________________________bd5b7720.png';
const buf = fs.readFileSync(inputPath);

let offset = 8;
const idatChunks = [];
let width = 0, height = 0;

while (offset < buf.length) {
  const length = buf.readUInt32BE(offset);
  const type = buf.toString('ascii', offset + 4, offset + 8);
  if (type === 'IHDR') {
    width = buf.readUInt32BE(offset + 8);
    height = buf.readUInt32BE(offset + 12);
  } else if (type === 'IDAT') {
    idatChunks.push(buf.slice(offset + 8, offset + 8 + length));
  }
  offset += 12 + length;
}

const compressed = Buffer.concat(idatChunks);
const decompressed = zlib.inflateSync(compressed);

const bpp = 3;
const stride = width * bpp;
const rawRgb = Buffer.alloc(width * height * 3);

let srcOffset = 0;
for (let y = 0; y < height; y++) {
  const filterType = decompressed[srcOffset++];
  const lineStart = y * stride;
  const prevLineStart = (y - 1) * stride;

  for (let x = 0; x < stride; x++) {
    const rawVal = decompressed[srcOffset++];
    const a = x >= bpp ? rawRgb[lineStart + x - bpp] : 0;
    const b = y > 0 ? rawRgb[prevLineStart + x] : 0;
    const c = (x >= bpp && y > 0) ? rawRgb[prevLineStart + x - bpp] : 0;

    let val = 0;
    if (filterType === 0) val = rawVal;
    else if (filterType === 1) val = (rawVal + a) & 0xff;
    else if (filterType === 2) val = (rawVal + b) & 0xff;
    else if (filterType === 3) val = (rawVal + Math.floor((a + b) / 2)) & 0xff;
    else if (filterType === 4) {
      const p = a + b - c;
      const pa = Math.abs(p - a);
      const pb = Math.abs(p - b);
      const pc = Math.abs(p - c);
      let pr = c;
      if (pa <= pb && pa <= pc) pr = a;
      else if (pb <= pc) pr = b;
      val = (rawVal + pr) & 0xff;
    }
    rawRgb[lineStart + x] = val;
  }
}

// Background reference
const bgR = 252, bgG = 249, bgB = 243;

function getDarkness(r, g, b) {
  return Math.sqrt((r - bgR)**2 + (g - bgG)**2 + (b - bgB)**2);
}

let minX = width, maxX = 0, minY = height, maxY = 0;
for (let y = 0; y < height; y++) {
  for (let x = 0; x < width; x++) {
    const idx = (y * width + x) * 3;
    const dist = getDarkness(rawRgb[idx], rawRgb[idx + 1], rawRgb[idx + 2]);
    if (dist > 20) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }
}

// Precise bounding box with minimal optical margin (8px) so it sits directly and natively inside header
const pad = 10;
const cropX = Math.max(0, minX - pad);
const cropY = Math.max(0, minY - pad);
const cropRight = Math.min(width - 1, maxX + pad);
const cropBottom = Math.min(height - 1, maxY + pad);
const newW = cropRight - cropX + 1;
const newH = cropBottom - cropY + 1;

console.log('Tightly cropped dimensions:', newW, 'x', newH);

const rgbaDark = Buffer.alloc(newW * newH * 4);  // Standard dark olive on light/cream backgrounds
const rgbaLight = Buffer.alloc(newW * newH * 4); // Inverted luminous ivory on dark backgrounds

for (let y = 0; y < newH; y++) {
  const origY = cropY + y;
  for (let x = 0; x < newW; x++) {
    const origX = cropX + x;
    const srcIdx = (origY * width + origX) * 3;
    const dstIdx = (y * newW + x) * 4;

    const r = rawRgb[srcIdx];
    const g = rawRgb[srcIdx + 1];
    const b = rawRgb[srcIdx + 2];

    const dist = getDarkness(r, g, b);

    let alpha = 0;
    if (dist <= 12) {
      alpha = 0;
    } else if (dist >= 60) {
      alpha = 255;
    } else {
      alpha = Math.round(((dist - 12) / 48) * 255);
    }

    if (alpha === 0) {
      rgbaDark[dstIdx] = 0;
      rgbaDark[dstIdx + 1] = 0;
      rgbaDark[dstIdx + 2] = 0;
      rgbaDark[dstIdx + 3] = 0;

      rgbaLight[dstIdx] = 0;
      rgbaLight[dstIdx + 1] = 0;
      rgbaLight[dstIdx + 2] = 0;
      rgbaLight[dstIdx + 3] = 0;
    } else {
      const aNorm = alpha / 255;
      // Defringe dark version: remove cream background contribution
      let defR = Math.round(Math.max(0, Math.min(255, (r - (1 - aNorm) * bgR) / aNorm)));
      let defG = Math.round(Math.max(0, Math.min(255, (g - (1 - aNorm) * bgG) / aNorm)));
      let defB = Math.round(Math.max(0, Math.min(255, (b - (1 - aNorm) * bgB) / aNorm)));

      rgbaDark[dstIdx] = defR;
      rgbaDark[dstIdx + 1] = defG;
      rgbaDark[dstIdx + 2] = defB;
      rgbaDark[dstIdx + 3] = alpha;

      // For light version (on dark hero image), preserve green tint in leaves and turn letters into elegant warm ivory (#FAF8F5)
      // Check if pixel is botanical green (g > r and g > b by margin)
      const isGreenLeaf = (defG > defR + 10) && (defG > defB + 10);
      if (isGreenLeaf) {
        rgbaLight[dstIdx] = Math.min(255, defR + 40);
        rgbaLight[dstIdx + 1] = Math.min(255, defG + 50);
        rgbaLight[dstIdx + 2] = Math.min(255, defB + 30);
      } else {
        rgbaLight[dstIdx] = 250;
        rgbaLight[dstIdx + 1] = 248;
        rgbaLight[dstIdx + 2] = 245;
      }
      rgbaLight[dstIdx + 3] = alpha;
    }
  }
}

function createPng(w, h, rgba) {
  const scanlineLen = w * 4 + 1;
  const rawData = Buffer.alloc(h * scanlineLen);

  for (let y = 0; y < h; y++) {
    const rowOffset = y * scanlineLen;
    rawData[rowOffset] = 0;
    rgba.copy(rawData, rowOffset + 1, y * w * 4, (y + 1) * w * 4);
  }

  const compressedData = zlib.deflateSync(rawData, { level: 9 });

  function crc32(buf) {
    let c = 0xffffffff;
    for (let i = 0; i < buf.length; i++) {
      c ^= buf[i];
      for (let j = 0; j < 8; j++) {
        c = (c >>> 1) ^ ((c & 1) ? 0xedb88320 : 0);
      }
    }
    return (c ^ 0xffffffff) >>> 0;
  }

  function makeChunk(type, data) {
    const len = data.length;
    const chunk = Buffer.alloc(12 + len);
    chunk.writeUInt32BE(len, 0);
    chunk.write(type, 4, 4, 'ascii');
    data.copy(chunk, 8);
    const typeAndData = chunk.slice(4, 8 + len);
    const crc = crc32(typeAndData);
    chunk.writeUInt32BE(crc, 8 + len);
    return chunk;
  }

  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(w, 0);
  ihdrData.writeUInt32BE(h, 4);
  ihdrData[8] = 8;
  ihdrData[9] = 6;
  ihdrData[10] = 0;
  ihdrData[11] = 0;
  ihdrData[12] = 0;
  const ihdrChunk = makeChunk('IHDR', ihdrData);
  const idatChunk = makeChunk('IDAT', compressedData);
  const iendChunk = makeChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk]);
}

fs.mkdirSync('public/assets/brand', { recursive: true });

const darkPng = createPng(newW, newH, rgbaDark);
fs.writeFileSync('public/assets/brand/fit_by_macro_logo_transparent.png', darkPng);
console.log('Saved transparent logo (dark):', darkPng.length);

const lightPng = createPng(newW, newH, rgbaLight);
fs.writeFileSync('public/assets/brand/fit_by_macro_logo_light.png', lightPng);
console.log('Saved transparent logo (light):', lightPng.length);
