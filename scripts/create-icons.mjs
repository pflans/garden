import sharp from 'sharp';

const makeSvg = (size) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">
  <rect width="${size}" height="${size}" rx="${size / 8}" fill="#16a34a"/>
</svg>`;

await sharp(Buffer.from(makeSvg(192))).png().toFile('public/icon-192.png');
await sharp(Buffer.from(makeSvg(512))).png().toFile('public/icon-512.png');
console.log('Done');
