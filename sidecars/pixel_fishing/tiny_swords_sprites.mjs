// Loads selected official Pixel Frog "Tiny Swords (Free Pack)" PNG spritesheets
// from disk once at sidecar startup and exposes them as self-contained base64 data URIs
// so both the CDP Shadow-DOM floating window and Aux Pane render 100% offline with zero CORS/CSP issues.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PACK_ROOT = join(__dirname, 'assets', 'tiny_swords', 'Tiny Swords (Free Pack)');

const SPRITE_FILES = {
  tilemap: 'Terrain/Tileset/Tilemap_color1.png',
  tilemap2: 'Terrain/Tileset/Tilemap_color2.png',
  shadow: 'Terrain/Tileset/Shadow.png',
  waterBg: 'Terrain/Tileset/Water Background color.png',
  waterFoam: 'Terrain/Tileset/Water Foam.png',
  pawnIdle: 'Units/Blue Units/Pawn/Pawn_Idle.png',
  house: 'Buildings/Blue Buildings/House1.png',
  treePine: 'Terrain/Resources/Wood/Trees/Tree1.png',
  treeSpruce: 'Terrain/Resources/Wood/Trees/Tree2.png',
  treeBirch: 'Terrain/Resources/Wood/Trees/Tree3.png',
  stump: 'Terrain/Resources/Wood/Trees/Stump 1.png',
  woodRes: 'Terrain/Resources/Wood/Wood Resource/Wood Resource.png',
  bush1: 'Terrain/Decorations/Bushes/Bushe1.png',
  bush2: 'Terrain/Decorations/Bushes/Bushe2.png',
  bush3: 'Terrain/Decorations/Bushes/Bushe3.png',
  rock1: 'Terrain/Decorations/Rocks/Rock1.png',
  rock2: 'Terrain/Decorations/Rocks/Rock2.png',
  waterRock: 'Terrain/Decorations/Rocks in the Water/Water Rocks_01.png',
  duck: 'Terrain/Decorations/Rubber Duck/Rubber duck.png',
  sheep: 'Terrain/Resources/Meat/Sheep/Sheep_Idle.png',
  splash: 'Particle FX/Water Splash.png',
};

let cachedDataUris = null;

export function loadTinySwordsSprites() {
  if (cachedDataUris) return cachedDataUris;
  const out = {};
  for (const [key, relPath] of Object.entries(SPRITE_FILES)) {
    const abs = join(PACK_ROOT, ...relPath.split('/'));
    const b64 = readFileSync(abs).toString('base64');
    out[key] = `data:image/png;base64,${b64}`;
  }
  cachedDataUris = out;
  return out;
}
