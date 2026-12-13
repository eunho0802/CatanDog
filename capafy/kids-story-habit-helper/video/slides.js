// 그림책 슬라이드 영상용 장면 그림 생성기 (모든 그림은 직접 그린 새 캐릭터).
// 사용: node slides.js <폰트.otf 경로> <출력 폴더>  → slide-01.png ... (1920x1080)
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const [fontPath, outDir] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
const fontB64 = fs.readFileSync(fontPath).toString('base64');

// ---------- 그림 조각 ----------
const stars = (n = 18, seed = 7) => {
  let s = seed, out = '';
  const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < n; i++) {
    const x = r() * 1920, y = r() * 520, k = 3 + r() * 5;
    out += `<path d="M${x} ${y - k * 2} L${x + k * .6} ${y - k * .6} L${x + k * 2} ${y} L${x + k * .6} ${y + k * .6} L${x} ${y + k * 2} L${x - k * .6} ${y + k * .6} L${x - k * 2} ${y} L${x - k * .6} ${y - k * .6}Z" fill="#FFF3B0" opacity="${.5 + r() * .5}"/>`;
  }
  return out;
};

const moon = (x, y, r = 110, face = true, sleepy = false) => `
  <circle cx="${x}" cy="${y}" r="${r * 1.6}" fill="#FFE9A8" opacity=".12"/>
  <circle cx="${x}" cy="${y}" r="${r}" fill="#FFE59A"/>
  ${face ? `
  ${sleepy
    ? `<path d="M${x - r * .45} ${y - r * .1} q${r * .15} ${r * .14} ${r * .3} 0 M${x + r * .15} ${y - r * .1} q${r * .15} ${r * .14} ${r * .3} 0" stroke="#8A6A2A" stroke-width="7" fill="none" stroke-linecap="round"/>`
    : `<circle cx="${x - r * .3}" cy="${y - r * .12}" r="${r * .08}" fill="#8A6A2A"/><circle cx="${x + r * .3}" cy="${y - r * .12}" r="${r * .08}" fill="#8A6A2A"/>`}
  <circle cx="${x - r * .5}" cy="${y + r * .18}" r="${r * .13}" fill="#FFB38A" opacity=".7"/>
  <circle cx="${x + r * .5}" cy="${y + r * .18}" r="${r * .13}" fill="#FFB38A" opacity=".7"/>
  <path d="M${x - r * .22} ${y + r * .22} q${r * .22} ${r * .22} ${r * .44} 0" stroke="#8A6A2A" stroke-width="7" fill="none" stroke-linecap="round"/>` : ''}`;

// 아기 공룡 뭉게. mood: happy | worried | sleepy, brush: 칫솔 들기
const LIFT = 190; // 캡션 자리를 비우려고 캐릭터를 위로 올림
const dino = (x, y, s = 1, mood = 'happy', brush = false) => {
  y -= LIFT;
  const eyes = mood === 'sleepy'
    ? `<path d="M-6 -150 q12 10 24 0 M40 -150 q12 10 24 0" stroke="#1F3B2A" stroke-width="6" fill="none" stroke-linecap="round"/>`
    : `<circle cx="6" cy="-152" r="11" fill="#1F3B2A"/><circle cx="52" cy="-152" r="11" fill="#1F3B2A"/>
       <circle cx="10" cy="-156" r="4" fill="#fff"/><circle cx="56" cy="-156" r="4" fill="#fff"/>`;
  const brows = mood === 'worried'
    ? `<path d="M-8 -166 l24 -10 M66 -166 l-24 -10" stroke="#1F3B2A" stroke-width="6" stroke-linecap="round"/>` : '';
  const mouth = mood === 'worried'
    ? `<ellipse cx="30" cy="-115" rx="10" ry="12" fill="#1F3B2A"/>`
    : mood === 'sleepy'
      ? `<path d="M20 -118 q10 6 20 0" stroke="#1F3B2A" stroke-width="6" fill="none" stroke-linecap="round"/>`
      : `<path d="M8 -124 q22 26 44 0" stroke="#1F3B2A" stroke-width="7" fill="#fff" stroke-linecap="round"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M-60 -40 Q-190 -20 -220 -90 Q-160 -40 -60 -80Z" fill="#6CC28A"/>
    ${[[-70, -200], [-95, -160], [-110, -115], [-108, -70]].map(([a, b]) => `<path d="M${a} ${b} l-38 -8 l22 34Z" fill="#F5B841"/>`).join('')}
    <ellipse cx="-20" cy="-90" rx="110" ry="100" fill="#7ED39B"/>
    <ellipse cx="0" cy="-70" rx="62" ry="68" fill="#D8F2C6"/>
    <circle cx="30" cy="-150" r="78" fill="#7ED39B"/>
    <ellipse cx="-60" cy="-2" rx="38" ry="22" fill="#6CC28A"/>
    <ellipse cx="30" cy="-2" rx="38" ry="22" fill="#6CC28A"/>
    <circle cx="-14" cy="-122" r="13" fill="#FF9E9E" opacity=".7"/><circle cx="76" cy="-122" r="13" fill="#FF9E9E" opacity=".7"/>
    ${eyes}${brows}${mouth}
    ${brush
      ? `<path d="M60 -100 q30 -10 40 -40" stroke="#6CC28A" stroke-width="26" fill="none" stroke-linecap="round"/>
         <rect x="70" y="-200" width="16" height="80" rx="8" fill="#5EB8F0" transform="rotate(25 78 -160)"/>
         <rect x="62" y="-222" width="30" height="26" rx="6" fill="#fff" transform="rotate(25 78 -160)"/>`
      : `<path d="M60 -90 q30 6 36 26" stroke="#6CC28A" stroke-width="26" fill="none" stroke-linecap="round"/>`}
    <path d="M-70 -90 q-30 6 -34 26" stroke="#6CC28A" stroke-width="26" fill="none" stroke-linecap="round"/>
  </g>`;
};

// 콩이 (성별 중립 디자인). pose: stand | brush | sleep
const kid = (x, y, s = 1, pose = 'stand', mouthOpen = false) => {
  y -= LIFT;
  const sleep = pose === 'sleep';
  const eyes = sleep
    ? `<path d="M-34 -232 q12 10 24 0 M14 -232 q12 10 24 0" stroke="#3A2A22" stroke-width="6" fill="none" stroke-linecap="round"/>`
    : `<circle cx="-22" cy="-234" r="9" fill="#3A2A22"/><circle cx="26" cy="-234" r="9" fill="#3A2A22"/>
       <circle cx="-19" cy="-237" r="3" fill="#fff"/><circle cx="29" cy="-237" r="3" fill="#fff"/>`;
  const mouth = mouthOpen
    ? `<path d="M-14 -200 q16 22 32 0Z" fill="#C2453F"/>`
    : sleep ? `<path d="M-6 -200 q8 5 16 0" stroke="#3A2A22" stroke-width="5" fill="none" stroke-linecap="round"/>`
      : `<path d="M-14 -204 q16 16 32 0" stroke="#3A2A22" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  const arm = pose === 'brush'
    ? `<path d="M50 -130 q40 -30 20 -80" stroke="#FFD9B8" stroke-width="24" fill="none" stroke-linecap="round"/>
       <rect x="56" y="-270" width="14" height="74" rx="7" fill="#FF8FB1" transform="rotate(-20 63 -233)"/>
       <rect x="48" y="-290" width="28" height="22" rx="5" fill="#fff" transform="rotate(-20 63 -233)"/>`
    : `<path d="M50 -130 q22 30 18 60" stroke="#FFD9B8" stroke-width="24" fill="none" stroke-linecap="round"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">
    ${sleep ? '' : `<rect x="-40" y="-40" width="30" height="44" rx="12" fill="#F7C948"/><rect x="12" y="-40" width="30" height="44" rx="12" fill="#F7C948"/>`}
    <rect x="-58" y="-160" width="116" height="130" rx="44" fill="#F7C948"/>
    <path d="M0 -118 l9 18 l20 3 l-15 14 l4 20 l-18 -10 l-18 10 l4 -20 l-15 -14 l20 -3Z" fill="#FFF6D5"/>
    <path d="M-50 -130 q-22 30 -18 60" stroke="#FFD9B8" stroke-width="24" fill="none" stroke-linecap="round"/>
    ${arm}
    <circle cx="2" cy="-226" r="74" fill="#FFD9B8"/>
    <path d="M-72 -236 q0 -80 74 -80 q74 0 74 80 q-30 -40 -74 -36 q-44 -4 -74 36Z" fill="#5B3A2A"/>
    <circle cx="-44" cy="-206" r="12" fill="#FF9E9E" opacity=".7"/><circle cx="48" cy="-206" r="12" fill="#FF9E9E" opacity=".7"/>
    ${eyes}${mouth}
  </g>`;
};

const bubble = (x, y, r, face = false) => `
  <circle cx="${x}" cy="${y}" r="${r}" fill="#BFE6FF" opacity=".35" stroke="#E6F6FF" stroke-width="4"/>
  <ellipse cx="${x - r * .35}" cy="${y - r * .4}" rx="${r * .22}" ry="${r * .13}" fill="#fff" opacity=".8" transform="rotate(-30 ${x} ${y})"/>
  ${face ? `<g transform="translate(${x} ${y + r * .1})">
     <path d="M${-r * .45} 0 q${r * .1} ${-r * .5} ${r * .45} ${-r * .45} q${r * .4} 0 ${r * .45} ${r * .45} q0 ${r * .35} ${-r * .45} ${r * .35} q${-r * .45} 0 ${-r * .45} ${-r * .35}Z" fill="#F3D7A6"/>
     <circle cx="${-r * .15}" cy="${-r * .05}" r="${r * .06}" fill="#5B3A2A"/><circle cx="${r * .15}" cy="${-r * .05}" r="${r * .06}" fill="#5B3A2A"/>
     <path d="M${-r * .12} ${r * .12} q${r * .12} ${r * .12} ${r * .24} 0" stroke="#5B3A2A" stroke-width="3" fill="none" stroke-linecap="round"/></g>` : ''}`;

const sparkle = (x, y, k = 22) => `<path d="M${x} ${y - k} Q${x} ${y} ${x + k} ${y} Q${x} ${y} ${x} ${y + k} Q${x} ${y} ${x - k} ${y} Q${x} ${y} ${x} ${y - k}Z" fill="#FFF3B0"/>`;

const windowFrame = (x, y) => `
  <rect x="${x}" y="${y}" width="420" height="360" rx="30" fill="#22345E" stroke="#C99A6B" stroke-width="18"/>
  <line x1="${x + 210}" y1="${y}" x2="${x + 210}" y2="${y + 360}" stroke="#C99A6B" stroke-width="12"/>
  <line x1="${x}" y1="${y + 180}" x2="${x + 420}" y2="${y + 180}" stroke="#C99A6B" stroke-width="12"/>`;

const floor = (c = '#4A3F6B') => `<path d="M0 640 Q960 600 1920 640 L1920 1080 L0 1080Z" fill="${c}"/>`;
const night = `<rect width="1920" height="1080" fill="url(#night)"/>`;
const room = `<rect width="1920" height="1080" fill="url(#room)"/><circle cx="1650" cy="160" r="260" fill="#FFD98A" opacity=".10"/>`;
const bath = `<rect width="1920" height="1080" fill="url(#bath)"/>
  ${Array.from({ length: 12 }, (_, i) => `<line x1="${i * 170}" y1="0" x2="${i * 170}" y2="640" stroke="#fff" opacity=".06" stroke-width="4"/>`).join('')}
  ${Array.from({ length: 4 }, (_, i) => `<line x1="0" y1="${i * 170}" x2="1920" y2="${i * 170}" stroke="#fff" opacity=".06" stroke-width="4"/>`).join('')}`;

// ---------- 장면 ----------
const scenes = [
  { art: `${night}${stars(40)}${moon(1620, 200, 120)}
      <path d="M0 720 Q480 580 960 700 Q1440 820 1920 680 L1920 1080 L0 1080Z" fill="#2B3A63"/>
      ${dino(1150, 900, 1.05, 'happy')}${kid(720, 900, 1.05, 'stand')}`,
    title: true, text: '콩이와 아기 공룡 뭉게의\n뽀득뽀득 밤' },
  { art: `${room}${windowFrame(1300, 150)}<g clip-path="url(#win)">${stars(14, 3)}${moon(1510, 320, 70)}</g>${floor()}
      ${kid(760, 860, 1.1, 'stand')}`,
    text: '밤이 왔어요.\n달님이 방긋 웃어요.' },
  { art: `${room}${floor()}
      <text x="300" y="200" font-size="120" fill="#FFE59A" font-family="K" font-weight="700" transform="rotate(-10 300 200)">쿵!</text>
      <text x="1450" y="170" font-size="100" fill="#FFE59A" font-family="K" font-weight="700" transform="rotate(8 1450 170)">쿵!</text>
      ${dino(1100, 860, 1.25, 'happy')}${kid(560, 860, 1.0, 'stand', true)}`,
    text: '쿵, 쿵, 쿵!\n초록색 아기 공룡 뭉게가 놀러 왔어요.' },
  { art: `${room}${floor()}${dino(960, 870, 1.45, 'worried')}
      ${[[1240, 150], [1300, 100], [1210, 80]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="10" fill="#F3D7A6"/>`).join('')}`,
    text: '"이 사이가 간질간질해.\n그런데 칫솔이 콕콕할까 봐 무서워."' },
  { art: `${bath}${floor('#3E5A86')}${dino(1250, 870, 1.1, 'worried')}${kid(700, 870, 1.15, 'brush', true)}`,
    text: '"내가 보여 줄게!"\n콩이가 칫솔을 잡아요.' },
  { art: `${bath}${floor('#3E5A86')}${kid(960, 880, 1.25, 'brush')}
      ${[[500, 300, 60], [640, 520, 40], [1340, 260, 70], [1460, 500, 45], [380, 600, 30], [1580, 680, 32]].map(([a, b, r]) => bubble(a, b, r)).join('')}`,
    text: '뽀득뽀득, 위에 이.\n뽀득뽀득, 아래 이. 뽀득뽀득, 반짝 이!' },
  { art: `${bath}${[[420, 420, 110], [800, 260, 90], [1180, 380, 120], [1540, 240, 95], [640, 680, 70], [1420, 650, 80]].map(([a, b, r]) => bubble(a, b, r, true)).join('')}`,
    text: '퐁, 퐁, 퐁!\n냠냠 부스러기들이 비눗방울 놀이터로 놀러 가요.' },
  { art: `${bath}${floor('#3E5A86')}${dino(1000, 880, 1.35, 'happy', true)}
      ${[[560, 340, 50], [1450, 300, 60], [1550, 560, 36]].map(([a, b, r]) => bubble(a, b, r)).join('')}`,
    text: '"나도 해 볼래!"\n뭉게도 뽀득뽀득. 하나도 안 아파요.' },
  { art: `${bath}<ellipse cx="960" cy="360" rx="470" ry="300" fill="#C99A6B"/><ellipse cx="960" cy="360" rx="430" ry="260" fill="#CFEAF7"/>
      <g clip-path="url(#mirror)">${kid(780, 860, 1.15, 'stand')}${dino(1160, 860, 1.05, 'happy')}</g>
      ${floor('#3E5A86')}${sparkle(700, 200, 34)}${sparkle(1250, 170, 28)}${sparkle(1300, 470, 22)}${sparkle(620, 500, 24)}`,
    text: '거울 속 이가\n반짝반짝 웃어요.' },
  { art: `${room}${windowFrame(1360, 120)}<g clip-path="url(#win2)">${stars(14, 5)}${moon(1570, 290, 70, true, true)}</g>${floor()}
      <rect x="300" y="420" width="1000" height="260" rx="60" fill="#8C6BB1"/>
      <rect x="320" y="340" width="200" height="120" rx="50" fill="#F4EEFF"/>
      ${kid(470, 680, .85, 'sleep')}${dino(900, 700, .8, 'sleepy')}
      <path d="M380 460 Q800 380 1280 460 L1280 640 Q800 680 380 640Z" fill="#B9A3E3"/>
      ${[[540, 540], [800, 520], [1060, 550]].map(([a, b]) => sparkle(a, b, 16)).join('')}
      <text x="1080" y="300" font-size="80" fill="#FFE59A" font-family="K" font-weight="700" opacity=".9">Z z z</text>`,
    text: '"잘 자, 뭉게." "잘 자, 콩이."\n달님도 소곤소곤, 잘 자.' },
];

const page = (sc) => `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@font-face{font-family:K;src:url(data:font/otf;base64,${fontB64});font-weight:700}
html,body{margin:0;width:1920px;height:1080px;overflow:hidden;background:#000}
.cap{position:absolute;left:0;right:0;margin:auto;width:fit-content;bottom:56px;max-width:1560px;padding:30px 64px;border-radius:44px;
  background:rgba(20,24,52,.72);color:#FFF8E6;font:700 64px/1.35 K;text-align:center;white-space:pre-line;letter-spacing:-.5px}
.title{bottom:auto;top:70px;font-size:92px;background:rgba(20,24,52,.55);color:#FFE59A}
</style></head><body>
<svg width="1920" height="1080" viewBox="0 0 1920 1080" xmlns="http://www.w3.org/2000/svg" style="position:absolute;inset:0">
<defs>
 <linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16204A"/><stop offset="1" stop-color="#3C3F7A"/></linearGradient>
 <linearGradient id="room" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A3566"/><stop offset="1" stop-color="#5A4E86"/></linearGradient>
 <linearGradient id="bath" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2F6E95"/><stop offset="1" stop-color="#4E8FB5"/></linearGradient>
 <clipPath id="win"><rect x="1300" y="150" width="420" height="360" rx="30"/></clipPath>
 <clipPath id="win2"><rect x="1360" y="120" width="420" height="360" rx="30"/></clipPath>
 <clipPath id="mirror"><ellipse cx="960" cy="360" rx="430" ry="260"/></clipPath>
</defs>${sc.art}</svg>
<div class="cap${sc.title ? ' title' : ''}">${sc.text}</div></body></html>`;

(async () => {
  const browser = await chromium.launch();
  const p = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  for (const [i, sc] of scenes.entries()) {
    await p.setContent(page(sc));
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(outDir, `slide-${String(i + 1).padStart(2, '0')}.png`) });
  }
  await browser.close();
  console.log(`${scenes.length} slides`);
})();
