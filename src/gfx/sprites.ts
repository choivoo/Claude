/** Code-generated pixel art: char maps -> offscreen canvases (normal + white flash). */
const PALETTE: Record<string, string> = {
  c: '#2bf0ff', C: '#138a9e', w: '#ffffff', k: '#0b0618',
  g: '#7dff6a', G: '#2f9e3a', o: '#ffb02b', O: '#b8641a',
  p: '#b56bff', P: '#5d2a9e', y: '#fff36b', r: '#ff3366', R: '#8a1430',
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

let cache: Record<string, Sprite> | null = null;

export function sprites(): Record<'player' | 'slime' | 'bat' | 'mage' | 'heart' | 'heartEmpty', Sprite> {
  cache ??= {
    player: build([
      '..cccc..',
      '.cccccc.',
      'ccwkcwkc',
      'cccccccc',
      'cCccccCc',
      '.cccccc.',
      '.cC..Cc.',
      '.cc..cc.',
    ]),
    slime: build([
      '...gggg...',
      '..gggggg..',
      '.gwkggwkg.',
      'gggggggggg',
      'gGgggggggG',
      'GGGGGGGGGG',
    ]),
    bat: build([
      'O...oo...O',
      'oO.oooo.Oo',
      'oooykkyooo',
      '.oooooooo.',
      '..O.oo.O..',
    ]),
    mage: build([
      '....p.....',
      '...ppp....',
      '..ppppp...',
      'PPPPPPPPP.',
      '.pkykyp...',
      '.ppppppp..',
      'ppppppppp.',
      '.P.P.P.P..',
    ]),
    heart: build(['.rr.rr.', 'rwrrrrr', 'rrrrrrr', '.rrrrR.', '..rrR..', '...R...']),
    heartEmpty: build(['.RR.RR.', 'R..R..R', 'R.....R', '.R...R.', '..R.R..', '...R...']),
  };
  return cache as ReturnType<typeof sprites>;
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
