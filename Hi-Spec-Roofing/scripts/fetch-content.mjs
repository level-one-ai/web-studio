// Copies Hi-Spec Roofing's own photos from their current website into this repository, so the new
// site shows their real work. Runs in the GitHub Action (it needs the open internet). Writes:
//   src/img/site/<name>.webp   every photo, at most 1600px wide
//   content/images.json        name -> { src, w, h }
import { mkdir, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import sharp from 'sharp';

const BASE = 'http://www.hispecroofingsystemsltd.co.uk/s/cc_images/';
const FILES = [
  // project gallery
  ...'32.PNG 33.PNG 34.PNG 35.jpg 36.jpg 37.jpeg 38.jpeg 39.jpeg 40.jpeg 41.jpeg 42.jpeg 43.jpeg 44.JPG 45.JPG 46.JPG 47.JPG 48.JPG 49.JPG 50.jpg 51.JPG 52.JPG 53.JPG 54.JPG 55.JPG 56.JPG 57.JPG 58.JPG 59.JPG 60.JPG 61.JPG'
    .split(' ').map((f) => `cache_583230${f}`),
  // service pages
  ...['58322797.jpg', '19919906.jpg', '58524290.jpg', '19924621.jpg', '19925465.jpg', '20461294.jpg', '19930176.PNG', '19930261.png', '20522763.jpg',
    '58524293.jpg', '39613252.jpg', '39613337.jpg', '39613340.jpg', '39613343.jpg', '39613346.jpg', '28370047.jpg', '28370052.jpg', '28370061.jpg', '28370057.jpg',
    '48511483.jpeg', '19885417.png', '19885486.png', '19886404.jpg', '20130291.png', '20130334.png', '20130360.png', '20459884.jpg', '20462273.jpg', '20462301.jpg',
    '58193593.JPG', '58193594.JPG', '58193595.JPG', '58194079.JPG', '58322778.png', '58194081.png'].map((f) => `teaserbox_${f}`),
];

const get = (u) => {
  for (let i = 0; i < 3; i++) {
    try { return execFileSync('curl', ['-sSL', '--fail', '--max-time', '40', '-A', 'Mozilla/5.0', u], { maxBuffer: 64 << 20 }); }
    catch (e) { console.log(`retry ${u}`); }
  }
  return null;
};

await mkdir('src/img/site', { recursive: true });
const out = {};
for (const f of FILES) {
  const name = f.replace(/^(cache|teaserbox)_/, '').replace(/\.[a-z]+$/i, '');
  let buf = get(BASE + f);
  if (!buf && f.startsWith('teaserbox_')) buf = get(BASE + f.replace('teaserbox_', 'cache_'));
  if (!buf) { console.log(`skip ${f}`); continue; }
  try {
    const img = sharp(buf).rotate().resize({ width: 1600, withoutEnlargement: true });
    const { data, info } = await img.webp({ quality: 80 }).toBuffer({ resolveWithObject: true });
    await writeFile(`src/img/site/${name}.webp`, data);
    out[name] = { src: `img/site/${name}.webp`, w: info.width, h: info.height };
    console.log(`saved ${name} ${info.width}x${info.height}`);
  } catch (e) { console.log(`bad image ${f}`); }
}
await writeFile('content/images.json', JSON.stringify(out, null, 1));
console.log(`${Object.keys(out).length} photos`);
