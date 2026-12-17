import type { Input } from '../core/input';

const STICK_RADIUS = 48;
const DEADZONE = 0.18;

/** True on touch-first devices (phones/tablets). */
export const isTouchDevice = (): boolean =>
  typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;

/**
 * DOM overlay: a floating stick on the left half, attack/dodge buttons on the right,
 * a pause button top-right. Taps anywhere else count as Enter (start/retry).
 */
export function setupTouch(input: Input, root: HTMLElement = document.body): void {
  if (!isTouchDevice()) return;
  const css = document.createElement('style');
  css.textContent = `
    .tc{position:fixed;inset:0;touch-action:none;user-select:none;-webkit-user-select:none;z-index:2}
    .tc-stick{position:fixed;width:${STICK_RADIUS * 2}px;height:${STICK_RADIUS * 2}px;margin:-${STICK_RADIUS}px 0 0 -${STICK_RADIUS}px;
      border-radius:50%;border:2px solid rgba(242,193,78,.5);background:rgba(26,16,32,.35);display:none;pointer-events:none}
    .tc-knob{position:absolute;left:50%;top:50%;width:40px;height:40px;margin:-20px 0 0 -20px;border-radius:50%;
      background:rgba(242,193,78,.7);border:2px solid #a8741a}
    .tc-btn{position:fixed;border-radius:50%;border:3px solid #a8741a;background:rgba(46,29,22,.75);color:#f3e2c0;
      font:bold 15px sans-serif;display:flex;align-items:center;justify-content:center}
    .tc-btn.on{background:rgba(242,193,78,.8);color:#1a1020}
    .tc-a{width:78px;height:78px;right:28px;bottom:36px}
    .tc-b{width:60px;height:60px;right:118px;bottom:24px}
    .tc-p{width:40px;height:40px;right:10px;top:10px;font-size:13px}
    .tc-rot{position:fixed;left:0;right:0;top:12px;text-align:center;color:#f2c14e;font:bold 14px sans-serif;
      text-shadow:0 1px 0 #000;pointer-events:none;display:none}
    @media (orientation: portrait){.tc-rot{display:block}}
  `;
  document.head.appendChild(css);

  const layer = document.createElement('div');
  layer.className = 'tc';
  const stick = document.createElement('div');
  stick.className = 'tc-stick';
  const knob = document.createElement('div');
  knob.className = 'tc-knob';
  stick.appendChild(knob);
  layer.appendChild(stick);
  const rot = document.createElement('div');
  rot.className = 'tc-rot';
  rot.textContent = '↻ 가로 화면으로 돌리면 더 크게 보여요';
  layer.appendChild(rot);
  root.appendChild(layer);

  const button = (cls: string, label: string, code: string): void => {
    const b = document.createElement('div');
    b.className = `tc-btn ${cls}`;
    b.textContent = label;
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      b.classList.add('on');
      input.inject(code, true);
    });
    const up = (e: PointerEvent): void => {
      e.preventDefault();
      b.classList.remove('on');
      input.inject(code, false);
    };
    b.addEventListener('pointerup', up);
    b.addEventListener('pointercancel', up);
    layer.appendChild(b);
  };
  button('tc-a', '공격', 'Space');
  button('tc-b', '회피', 'ShiftLeft');
  button('tc-p', 'II', 'KeyP');

  let stickId: number | null = null, ox = 0, oy = 0;
  layer.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (e.clientX < window.innerWidth / 2 && stickId === null) {
      stickId = e.pointerId;
      ox = e.clientX;
      oy = e.clientY;
      stick.style.left = `${ox}px`;
      stick.style.top = `${oy}px`;
      stick.style.display = 'block';
      knob.style.transform = 'translate(0,0)';
    }
    // Any tap also confirms menus (title / game over).
    input.inject('Enter', true);
    input.inject('Enter', false);
  });
  layer.addEventListener('pointermove', (e) => {
    if (e.pointerId !== stickId) return;
    let dx = (e.clientX - ox) / STICK_RADIUS, dy = (e.clientY - oy) / STICK_RADIUS;
    const l = Math.hypot(dx, dy);
    if (l > 1) { dx /= l; dy /= l; }
    knob.style.transform = `translate(${dx * STICK_RADIUS * 0.6}px,${dy * STICK_RADIUS * 0.6}px)`;
    if (l < DEADZONE) input.setVirtualAxis(0, 0);
    else input.setVirtualAxis(dx, dy);
  });
  const release = (e: PointerEvent): void => {
    if (e.pointerId !== stickId) return;
    stickId = null;
    stick.style.display = 'none';
    input.setVirtualAxis(0, 0);
  };
  layer.addEventListener('pointerup', release);
  layer.addEventListener('pointercancel', release);
}
