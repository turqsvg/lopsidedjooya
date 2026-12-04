// Finds public/profile/avatar.* and banner.* and records their real sizes.
// Runs automatically before `npm run dev` and `npm run build`. Images are never altered.
import fs from 'node:fs';
import path from 'node:path';
import { imageSize } from 'image-size';

const dir = path.join(process.cwd(), 'public', 'profile');
const files = fs.existsSync(dir) ? fs.readdirSync(dir) : [];

function find(name) {
  const matches = files.filter((f) => new RegExp(`^${name}\\.(png|jpe?g|webp|gif|avif)$`, 'i').test(f));
  if (!matches.length) return null;
  if (matches.length > 1) console.warn(`[images] several "${name}" files found, using ${matches[0]}`);
  const data = fs.readFileSync(path.join(dir, matches[0]));
  const d = imageSize(data);
  const turned = (d.orientation ?? 1) >= 5;
  // The version query makes browsers fetch a replaced image instead of a cached one.
  return { src: `/profile/${matches[0]}?v=${data.length}`, width: turned ? d.height : d.width, height: turned ? d.width : d.height };
}

const out = { avatar: find('avatar'), banner: find('banner') };
fs.writeFileSync(path.join(process.cwd(), 'content', 'profile-images.generated.json'), JSON.stringify(out, null, 2) + '\n');
console.log(`[images] avatar: ${out.avatar ? 'found' : 'not added yet'}, banner: ${out.banner ? 'found' : 'not added yet'}`);
