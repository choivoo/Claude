# 던전 용사 · Dungeon Hero

횃불이 흔들리는 던전에서 몰려오는 슬라임·늑대·고블린 주술사를 베어 넘기는 픽셀 액션 게임.
Vite + TypeScript + Canvas 2D. 외부 에셋 없음 — 그래픽은 코드로 그린 픽셀 아트, 소리는 Web Audio 합성.

## 실행
```bash
npm install
npm run dev       # http://localhost:5173
npm test          # 단위 테스트 (Vitest)
npm run build     # 타입 검사 + dist/ 빌드
npm run preview   # 빌드 결과 확인 http://localhost:4173
```

## 조작
| 동작 | 키보드 | 터치 |
|---|---|---|
| 이동 | 방향키 / WASD | 화면 왼쪽 드래그(가상 스틱) |
| 공격 | Space / J / Z | 공격 버튼 |
| 회피(무적) | Shift / K / X | 회피 버튼 |
| 일시정지 | P / Esc | II 버튼 |
| 소리 켜기/끄기 | M | — |
| 흔들림·플래시 줄이기 | V (타이틀/일시정지) | — |
| 디버그(FPS·히트박스) | F1 | — |

## 구조
```
src/
├─ main.ts        진입점, 씬 전환, 화면 배율
├─ config.ts      밸런스·이펙트 상수 전부
├─ core/          loop(고정 timestep), input, time, math, storage, settings
├─ entities/      entity, player, enemy, projectile(풀), pickup
├─ systems/       collision(+공간 그리드), arena, combat(콤보), spawner(난이도)
├─ fx/            hitstop, shake, trail, particles(풀), popups
├─ gfx/           sprites(픽셀 맵), tiles(던전), lighting(횃불 조명), emblem
├─ audio/         sfx (Web Audio 합성)
├─ scenes/        title, game(+일시정지), gameover
└─ ui/            hud, text, debug, touch
```

## 배포 (Netlify)
`netlify.toml`에 빌드 설정이 들어 있습니다 (`npm run build` → `dist`).
Netlify에서 이 저장소를 Import 하거나 `netlify deploy --prod`로 배포하세요.
