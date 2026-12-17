/** Code-generated pixel art: char maps -> offscreen canvases (normal + white flash). */
const PALETTE: Record<string, string> = {
  k: '#1a1020', w: '#ffffff',
  s: '#d6dde4', S: '#7d8896', T: '#4b5361',
  b: '#3d6ad6', B: '#1f3880',
  g: '#f2c14e', G: '#a8741a',
  f: '#f0c08a',
  n: '#7a4a2a', N: '#4a2a16',
  e: '#6bd04a', E: '#2f7a2a', l: '#c4f59a',
  x: '#b4bac4', X: '#6a707c', z: '#3e434e',
  o: '#86b33c', O: '#4a6b1f', p: '#8a45c0', P: '#4e2472', y: '#ffe36b',
  r: '#e0413a', R: '#7a1622', q: '#ff9a9a',
};

export interface Sprite {
  w: number;
  h: number;
  normal: HTMLCanvasElement;
  white: HTMLCanvasElement;
}

function build(rows: string[]): Sprite {
  const w = Math.max(...rows.map((r) => r.length)), h = rows.length;
  const mk = (white: boolean): HTMLCanvasElement => {
    const cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    const c = cv.getContext('2d')!;
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const col = PALETTE[row[x]];
        if (!col) continue;
        c.fillStyle = white ? '#ffffff' : col;
        c.fillRect(x, y, 1, 1);
      }
    });
    return cv;
  };
  return { w, h, normal: mk(false), white: mk(true) };
}

const KNIGHT_TOP = [
  '....kkkk....',
  '...kssssk...',
  '..ksssssSk..',
  '..kskkkkSk..',
  '..kSsssSSk..',
  '.kBkkggkkBk.',
  'kbbksssSkbbk',
  'kbBkgsgSkBbk',
  'kbbkSssSkbBk',
  '.kBkkkkkkBk.',
];

export type SpriteName =
  | 'knight0' | 'knight1' | 'slime0' | 'slime1' | 'wolf0' | 'wolf1'
  | 'shaman0' | 'shaman1' | 'heart' | 'heartEmpty' | 'skull';

let cache: Record<SpriteName, Sprite> | null = null;

export function sprites(): Record<SpriteName, Sprite> {
  cache ??= {
    knight0: build([...KNIGHT_TOP, '..knNk.knNk.', '..kNNk.kNNk.', '..kkk...kkk.']),
    knight1: build([...KNIGHT_TOP, '..knNkknNk..', '...kNNkNNk..', '....kkkkk...']),
    slime0: build([
      '....kkkk....',
      '..kkelllek..',
      '.keelleeeek.',
      '.keekeekeek.',
      'keeeeeeeeEEk',
      'keEeeeeeeEEk',
      '.kEEEEEEEEk.',
      '..kkkkkkkk..',
    ]),
    slime1: build([
      '............',
      '...kkkkkk...',
      '.kkelllleek.',
      'keeekeekeeek',
      'keeeeeeeeEEk',
      'kEEEEEEEEEEk',
      '.kkkkkkkkkk.',
    ]),
    wolf0: build([
      '...........kk..',
      '..........kxxk.',
      'kk.......kxxxyk',
      'kXk.kkkkkxxxxxk',
      '.kXkxxxxxxxxzk.',
      '..kxxxxxxxxXk..',
      '..kXXxxxxXXk...',
      '..kzk.kXk.kzk..',
      '..kk..kk...kk..',
    ]),
    wolf1: build([
      '...........kk..',
      '..........kxxk.',
      '.........kxxxyk',
      'kk..kkkkkxxxxxk',
      'kXkkxxxxxxxxzk.',
      '.kkxxxxxxxxXk..',
      '..kXXxxxxXXk...',
      '.kzk..kXk..kzk.',
      '.kk...kk....kk.',
    ]),
    shaman0: build([
      '.....kk.....',
      '....kppk....',
      '...kpppPk...',
      '..kpppppPk..',
      '.kkkkkkkkkk.',
      '..koyooyok..',
      '..koooooOk..',
      '.kpkoookpPkn',
      'kppPkkkkpPPn',
      'kpppPppppPkn',
      '.kppPpppPPkn',
      '..kkkkkkkk.n',
    ]),
    shaman1: build([
      '.....kk.....',
      '....kppk....',
      '...kpppPk...',
      '..kpppppPk..',
      '.kkkkkkkkkk.',
      '..koyooyok..',
      '..koooooOk.y',
      '.kpkoookpPkn',
      'kppPkkkkpPPn',
      'kpppPppppPkn',
      '..kpPppPPk.n',
      '...kkkkkk..n',
    ]),
    heart: build(['.kk.kk.', 'krqkrrk', 'krrrrRk', '.krrRk.', '..kRk..', '...k...']),
    heartEmpty: build(['.kk.kk.', 'kRRkRRk', 'kRRRRRk', '.kRRRk.', '..kRk..', '...k...']),
    skull: build(['.kkkk.', 'kwwwwk', 'kwkwkk', 'kwwwwk', '.kwkw.']),
  };
  return cache;
}

/** Draw a sprite centered at (x,y), optionally mirrored and/or white-flashed. */
export function drawSprite(
  ctx: CanvasRenderingContext2D, s: Sprite, x: number, y: number, flip = false, white = false,
): void {
  const img = white ? s.white : s.normal;
  const dx = Math.round(x - s.w / 2), dy = Math.round(y - s.h / 2);
  if (!flip) {
    ctx.drawImage(img, dx, dy);
    return;
  }
  ctx.save();
  ctx.translate(dx + s.w, dy);
  ctx.scale(-1, 1);
  ctx.drawImage(img, 0, 0);
  ctx.restore();
}

/** Soft elliptical ground shadow under a character. */
export function drawShadow(ctx: CanvasRenderingContext2D, x: number, y: number, w: number): void {
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(Math.round(x), Math.round(y), w / 2, 1.5, 0, 0, Math.PI * 2);
  ctx.fill();
}
