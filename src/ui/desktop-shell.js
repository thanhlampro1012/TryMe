// TRYME Virtual Windows 11 Desktop Shell UI — tuân thủ CSP chặt (0 style inline, 0 script inline).
import { t, svgIcon } from '../i18n.js';
import { COSMETIC_CATALOG, DECOR_CATALOG, DEMO_TRACKS } from '../kernel.js';
import { PIE_SLICES, resolveSliceFromDelta } from '../plugins/piewheel.js';
import { PET_ANIMATIONS, renderPetSprite } from '../plugins/desktop-pet.js';
import { getQuestSteps } from '../storyboard.js';

let shellSeq = 0;

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function safeHref(raw) {
  const s = String(raw || '').trim();
  if (!s) return '#';
  return /^(https?:\/\/|\/|#)/i.test(s) ? s : '#';
}

function isExternalHref(href) {
  if (!/^https?:\/\//i.test(href)) return false;
  try {
    return typeof window !== 'undefined' && new URL(href, window.location.href).origin !== window.location.origin;
  } catch {
    return true;
  }
}

function fmtClock(date) {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

function fmtCountdown(sec) {
  const n = Number(sec);
  const s = Number.isFinite(n) ? Math.max(0, Math.floor(n)) : 0;
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

// Tạo đường SVG cung quạt đối xứng quanh tâm (cx, cy) cho 8 cánh PieWheel.
function buildSectorPath(cx, cy, rIn, rOut, startDeg, endDeg) {
  const a1 = (startDeg * Math.PI) / 180;
  const a2 = (endDeg * Math.PI) / 180;
  const x1 = (cx + rOut * Math.cos(a1)).toFixed(2);
  const y1 = (cy + rOut * Math.sin(a1)).toFixed(2);
  const x2 = (cx + rOut * Math.cos(a2)).toFixed(2);
  const y2 = (cy + rOut * Math.sin(a2)).toFixed(2);
  const x3 = (cx + rIn * Math.cos(a2)).toFixed(2);
  const y3 = (cy + rIn * Math.sin(a2)).toFixed(2);
  const x4 = (cx + rIn * Math.cos(a1)).toFixed(2);
  const y4 = (cy + rIn * Math.sin(a1)).toFixed(2);
  return `M${x1} ${y1} A${rOut} ${rOut} 0 0 1 ${x2} ${y2} L${x3} ${y3} A${rIn} ${rIn} 0 0 0 ${x4} ${y4} Z`;
}

// Dựng sân phòng SVG gọn gàng phản ánh đúng các vật phẩm đã đặt trong Phòng nhỏ Desktop Pet.
function buildRoomSvg(placedDecor, sceneAriaLabel) {
  const has = id => placedDecor.includes(id);
  const lampSvg = has('lamp') ? `
    <g class="tm-room-decor tm-rd-lamp" data-room-decor="lamp">
      <polygon class="tm-r-lamp-glow" points="35,44 12,86 58,86"/>
      <rect class="tm-r-desk" x="14" y="64" width="44" height="22" rx="2"/>
      <rect class="tm-r-desk-top" x="12" y="62" width="48" height="4" rx="1.5"/>
      <path class="tm-r-lamp-arm" d="M28 62 L24 48 L34 42" fill="none" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      <path class="tm-r-lamp-shade" d="M28 44 L42 44 L39 36 L31 36 Z"/>
      <rect class="tm-r-lamp-base" x="23" y="60" width="11" height="2.6" rx="1"/>
    </g>` : '';
  const booksSvg = has('books') ? `
    <g class="tm-room-decor tm-rd-books" data-room-decor="books">
      <rect class="tm-r-shelf" x="72" y="45" width="54" height="4.5" rx="1.5"/>
      <rect class="tm-r-book tm-r-book-a" x="76" y="30" width="7" height="15" rx="1"/>
      <rect class="tm-r-book tm-r-book-b" x="85" y="27" width="8" height="18" rx="1"/>
      <rect class="tm-r-book tm-r-book-c" x="95" y="32" width="7" height="13" rx="1"/>
      <rect class="tm-r-book tm-r-book-d" x="104" y="29" width="9" height="16" rx="1"/>
      <rect class="tm-r-book tm-r-book-a" x="115" y="33" width="6" height="12" rx="1"/>
    </g>` : '';
  const posterSvg = has('poster') ? `
    <g class="tm-room-decor tm-rd-poster" data-room-decor="poster">
      <rect class="tm-r-poster-frame" x="174" y="18" width="34" height="36" rx="3"/>
      <rect class="tm-r-poster-bg" x="177" y="21" width="28" height="30" rx="1.5"/>
      <ellipse class="tm-r-poster-ring" cx="191" cy="36" rx="10" ry="4.5" transform="rotate(-22 191 36)"/>
      <circle class="tm-r-poster-core" cx="191" cy="36" r="3.4"/>
      <circle class="tm-r-poster-star" cx="199" cy="28" r="1.4"/>
    </g>` : '';
  const plantSvg = has('plant') ? `
    <g class="tm-room-decor tm-rd-plant" data-room-decor="plant">
      <path class="tm-r-leaf-a" d="M234 68 C228 54 218 52 222 65 C224 70 230 71 234 68 Z"/>
      <path class="tm-r-leaf-b" d="M235 67 C235 50 245 48 245 61 C245 67 240 69 235 67 Z"/>
      <path class="tm-r-leaf-c" d="M234 66 C230 48 238 44 239 58 C239 63 237 66 234 66 Z"/>
      <path class="tm-r-pot" d="M225 68 L244 68 L241 86 L228 86 Z"/>
      <rect class="tm-r-pot-rim" x="223" y="66" width="23" height="4" rx="1.5"/>
    </g>` : '';
  return `<svg class="tm-room-svg" viewBox="0 0 264 118" role="img" aria-label="${esc(sceneAriaLabel)}">
    <rect class="tm-r-wall" x="0" y="0" width="264" height="86"/>
    <g class="tm-r-window" aria-hidden="true">
      <rect class="tm-r-win-sky" x="132" y="14" width="32" height="34" rx="3"/>
      <circle class="tm-r-win-moon" cx="154" cy="24" r="3.5"/>
      <circle class="tm-r-win-star" cx="141" cy="22" r="1.1"/>
      <circle class="tm-r-win-star" cx="146" cy="31" r="1"/>
      <line class="tm-r-win-bar" x1="148" y1="14" x2="148" y2="48"/>
      <line class="tm-r-win-bar" x1="132" y1="31" x2="164" y2="31"/>
      <rect class="tm-r-win-frame" x="132" y="14" width="32" height="34" rx="3" fill="none"/>
    </g>
    <rect class="tm-r-floor" x="0" y="86" width="264" height="32"/>
    <line class="tm-r-baseboard" x1="0" y1="86" x2="264" y2="86"/>
    <ellipse class="tm-r-rug" cx="132" cy="102" rx="58" ry="9"/>
    ${booksSvg}${posterSvg}${lampSvg}${plantSvg}
  </svg>`;
}

export function mountDesktopShell(container, kernel, { piePlugin, downloads = {}, atlasUrl = '', onDownloadClick } = {}) {
  if (!container) throw new Error('TRYME requires a valid mount container');

  const uid = ++shellSeq;
  const notesId = `tm-notes-input-${uid}`;
  const captureId = `tm-capture-in-${uid}`;
  const winTitleId = id => `tm-win-title-${id}-${uid}`;

  const root = document.createElement('div');
  root.className = 'tm-root';
  container.replaceChildren(root);

  // Tải sprite pixel-art MIT từ Desktop-Pet (tùy chọn, có fallback vector nếu thiếu).
  const atlasImg = new Image();
  atlasImg.decoding = 'async';
  atlasImg.onload = () => {
    drawPetOnce();
    drawRoomPetOnce();
  };
  if (atlasUrl) atlasImg.src = atlasUrl;

  const prefersReducedMotion = () =>
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  // Cấu trúc DOM cố định để cập nhật mượt không làm mất focus input hoặc phá vỡ animation.
  root.innerHTML = `
    <div class="tm-topbar" role="toolbar" aria-label="TRYME Controls">
      <div class="tm-presets" role="tablist" aria-label="Apps"></div>
      <div class="tm-top-actions">
        <button type="button" class="tm-btn tm-btn-accent" data-action="open-wheel">
          ${svgIcon('wheel')}<span></span>
        </button>
        <button type="button" class="tm-btn tm-btn-icon" data-action="toggle-theme" aria-label="Theme">
          ${svgIcon('sun')}
        </button>
        <button type="button" class="tm-btn tm-btn-icon" data-action="reset-sandbox" aria-label="Reset">
          ${svgIcon('reset')}
        </button>
      </div>
    </div>

    <div class="tm-layout">
      <section class="tm-stage-wrap">
        <div class="tm-desktop" tabindex="0" role="region" aria-label="Virtual Windows Desktop">
          <div class="tm-wallpaper" aria-hidden="true"></div>

          <!-- Dynamic Island Windows (GitHub Dark Dimmed) -->
          <div class="tm-island-anchor">
            <div class="tm-island" role="region" aria-label="Dynamic Island Windows">
              <div class="tm-island-pill">
                <button type="button" class="tm-island-mic" data-action="toggle-mic" aria-pressed="false"></button>
                <button type="button" class="tm-island-center" data-action="toggle-island" aria-expanded="false"></button>
                <span class="tm-island-badge" aria-hidden="true"></span>
              </div>
              <div class="tm-clip-preview" hidden></div>
              <div class="tm-island-drawer" hidden></div>
            </div>
          </div>

          <!-- HUD Toast độc lập: vẫn hiện ở preset 1 ứng dụng và không đẩy ngăn kéo Island bị nhảy dòng -->
          <div class="tm-island-toast tm-hud-toast" role="status" aria-live="polite" hidden></div>

          <p class="tm-mobile-hint"></p>

          <!-- Cửa sổ ứng dụng mẫu Windows 11 -->
          <div class="tm-windows">
            <article class="tm-win" data-win="notes" role="region" aria-labelledby="${winTitleId('notes')}">
              <header class="tm-win-bar" data-drag-win="notes">
                <span class="tm-win-title">${svgIcon('note')}<strong id="${winTitleId('notes')}" class="tm-win-title-text"></strong><span class="tm-pin-badge" hidden>PIN</span><span class="tm-win-state-badge" hidden></span></span>
                <div class="tm-win-controls">
                  <button type="button" class="tm-wc" data-win-act="snap-left" data-win="notes">${svgIcon('snapLeft')}</button>
                  <button type="button" class="tm-wc" data-win-act="snap-right" data-win="notes">${svgIcon('snapRight')}</button>
                  <button type="button" class="tm-wc" data-win-act="maximize" data-win="notes">${svgIcon('maximize')}</button>
                  <button type="button" class="tm-wc" data-win-act="pin" data-win="notes">${svgIcon('pin')}</button>
                </div>
              </header>
              <div class="tm-win-body">
                <label class="tm-sr-only tm-notes-label" for="${notesId}">Study Notes</label>
                <textarea id="${notesId}" class="tm-notes-area" rows="4" spellcheck="false"></textarea>
                <p class="tm-win-helper tm-notes-helper"></p>
                <div class="tm-quick-chips">
                  <button type="button" class="tm-chip" data-text-mode="upper"></button>
                  <button type="button" class="tm-chip" data-text-mode="lower"></button>
                  <button type="button" class="tm-chip" data-text-mode="ascii"></button>
                  <button type="button" class="tm-chip" data-text-mode="json"></button>
                </div>
              </div>
            </article>

            <article class="tm-win" data-win="code" role="region" aria-labelledby="${winTitleId('code')}">
              <header class="tm-win-bar" data-drag-win="code">
                <span class="tm-win-title">${svgIcon('code')}<strong id="${winTitleId('code')}" class="tm-win-title-text"></strong><span class="tm-pin-badge" hidden>PIN</span><span class="tm-win-state-badge" hidden></span></span>
                <div class="tm-win-controls">
                  <button type="button" class="tm-wc" data-win-act="snap-left" data-win="code">${svgIcon('snapLeft')}</button>
                  <button type="button" class="tm-wc" data-win-act="snap-right" data-win="code">${svgIcon('snapRight')}</button>
                  <button type="button" class="tm-wc" data-win-act="maximize" data-win="code">${svgIcon('maximize')}</button>
                  <button type="button" class="tm-wc" data-win-act="pin" data-win="code">${svgIcon('pin')}</button>
                </div>
              </header>
              <div class="tm-win-body">
                <p class="tm-win-helper tm-code-helper"></p>
                <div class="tm-snippet-list">
                  <div class="tm-snippet">
                    <code>--accent: <span class="tm-swatch-dot" data-swatch="#539bf5"></span>#539bf5;</code>
                    <button type="button" class="tm-mini-btn" data-copy="#539bf5">${svgIcon('copy')}<span>Copy</span></button>
                  </div>
                  <div class="tm-snippet">
                    <code>const total = (12+8)*3;</code>
                    <button type="button" class="tm-mini-btn" data-copy="(12+8)*3">${svgIcon('copy')}<span>Copy</span></button>
                  </div>
                  <div class="tm-snippet">
                    <code>// vocab: reschedule</code>
                    <button type="button" class="tm-mini-btn" data-copy="reschedule">${svgIcon('copy')}<span>Copy</span></button>
                  </div>
                </div>
              </div>
            </article>

            <article class="tm-win" data-win="media" role="region" aria-labelledby="${winTitleId('media')}">
              <header class="tm-win-bar" data-drag-win="media">
                <span class="tm-win-title">${svgIcon('music')}<strong id="${winTitleId('media')}" class="tm-win-title-text"></strong><span class="tm-pin-badge" hidden>PIN</span><span class="tm-win-state-badge" hidden></span></span>
                <div class="tm-win-controls">
                  <button type="button" class="tm-wc" data-win-act="snap-left" data-win="media">${svgIcon('snapLeft')}</button>
                  <button type="button" class="tm-wc" data-win-act="snap-right" data-win="media">${svgIcon('snapRight')}</button>
                  <button type="button" class="tm-wc" data-win-act="maximize" data-win="media">${svgIcon('maximize')}</button>
                  <button type="button" class="tm-wc" data-win-act="pin" data-win="media">${svgIcon('pin')}</button>
                </div>
              </header>
              <div class="tm-win-body tm-media-body">
                <p class="tm-win-helper tm-media-helper"></p>
                <div class="tm-media-row">
                  <button type="button" class="tm-chip tm-chip-primary" data-action="toggle-media"></button>
                  <button type="button" class="tm-chip" data-action="start-download"></button>
                </div>
                <div class="tm-dl-bar" hidden><div class="tm-dl-fill"></div></div>
                <p class="tm-lyric-line"></p>
              </div>
            </article>
          </div>

          <!-- Nút nổi đẩy văn bản bôi đen sang Dynamic Island Clipboard Preview -->
          <div class="tm-sel-pop" hidden role="toolbar" aria-label="Send selection to Dynamic Island">
            <button type="button" class="tm-sel-pop-btn" data-action="send-selection-island">
              ${svgIcon('island')}<span></span>
            </button>
          </div>

          <!-- Thẻ ghim SnapLens OCR nổi -->
          <aside class="tm-snap-card" hidden aria-live="polite"></aside>

          <!-- Phòng nhỏ của Desktop Pet -->
          <section class="tm-pet-room tm-room" hidden aria-label="Desktop Pet Mini Room"></section>

          <!-- Lớp phủ PieWheel SVG v0.2 8 cung quạt + tia vector + vòng phụ -->
          <div class="tm-wheel-layer" hidden>
            <div class="tm-wheel" role="menu" aria-label="PieWheel Radial Menu">
              <div class="tm-wheel-ring"></div>
              <svg class="tm-wheel-svg" viewBox="0 0 244 244" aria-hidden="true" focusable="false">
                <circle class="tm-wheel-svg-track" cx="122" cy="122" r="115"/>
                <g class="tm-wheel-wedges"></g>
                <g class="tm-wheel-ray-group" data-active="false">
                  <line class="tm-wheel-ray" x1="122" y1="122" x2="122" y2="122"/>
                  <circle class="tm-wheel-ray-dot" cx="122" cy="122" r="4"/>
                </g>
              </svg>
              <button type="button" class="tm-wheel-hub" role="menuitem" data-action="close-wheel">
                <span class="tm-wheel-hub-label">PieWheel</span>
                <small class="tm-wheel-hub-hint">ESC</small>
              </button>
              <div class="tm-wheel-slices"></div>
              <div class="tm-wheel-sub" hidden></div>
            </div>
          </div>

          <!-- Desktop Pet trên Taskbar -->
          <div class="tm-pet-anchor">
            <div class="tm-pet-dock" hidden></div>
            <button type="button" class="tm-pet-btn" data-action="toggle-pet-dock" aria-expanded="false">
              <canvas class="tm-pet-canvas" width="64" height="64"></canvas>
              <span class="tm-pet-coin-tag"></span>
            </button>
          </div>

          <!-- Windows 11 Taskbar -->
          <footer class="tm-taskbar" aria-label="Windows Taskbar">
            <div class="tm-tb-left">
              <span class="tm-tb-app-dot" title="TRYME"></span>
              <span class="tm-tb-hint"></span>
            </div>
            <div class="tm-tb-center">
              <button type="button" class="tm-tb-btn" data-focus-win="notes" aria-label="Notes">${svgIcon('note')}</button>
              <button type="button" class="tm-tb-btn" data-focus-win="code" aria-label="Code">${svgIcon('code')}</button>
              <button type="button" class="tm-tb-btn" data-focus-win="media" aria-label="Media">${svgIcon('music')}</button>
              <button type="button" class="tm-tb-btn tm-tb-wheel" data-action="open-wheel" aria-label="PieWheel">${svgIcon('wheel')}</button>
              <button type="button" class="tm-tb-btn tm-tb-pet" data-action="toggle-pet-dock" aria-label="Desktop Pet">${svgIcon('heart')}</button>
            </div>
            <div class="tm-tb-tray">
              <button type="button" class="tm-tray-mic" data-action="toggle-mic" aria-pressed="false"></button>
              <time class="tm-tb-clock"></time>
            </div>
          </footer>
        </div>
      </section>

      <!-- Thanh dẫn dắt Storyboard + Thẻ chuyển đổi + CTA tải bản thật -->
      <aside class="tm-sidebar" aria-label="Interactive Guide">
        <div class="tm-guide-card">
          <div class="tm-guide-head">
            <span class="tm-guide-kicker">TRYME</span>
            <strong class="tm-guide-progress"></strong>
          </div>
          <p class="tm-guide-tagline"></p>
          <ol class="tm-quest-list"></ol>
          <div class="tm-complete-banner" hidden></div>
        </div>
        <section class="tm-compare-card" hidden aria-label="Compare Web vs Native"></section>
        <div class="tm-cta-card"></div>
      </aside>
    </div>

    <div class="tm-live-region tm-sr-only" role="status" aria-live="polite"></div>
  `;

  // Tham chiếu các nút DOM hay cập nhật.
  const q = sel => root.querySelector(sel);
  const qa = sel => root.querySelectorAll(sel);
  const topbarEl = q('.tm-topbar');
  const desktopEl = q('.tm-desktop');
  const windowsEl = q('.tm-windows');
  const sidebarEl = q('.tm-sidebar');
  const presetsEl = q('.tm-presets');
  const openWheelBtn = q('[data-action="open-wheel"]');
  const tbWheelBtn = q('.tm-tb-wheel');
  const tbPetBtn = q('.tm-tb-pet');
  const themeBtn = q('[data-action="toggle-theme"]');
  const resetBtn = q('[data-action="reset-sandbox"]');
  const islandAnchor = q('.tm-island-anchor');
  const islandEl = q('.tm-island');
  const islandMicBtn = q('.tm-island-mic');
  const islandCenterBtn = q('.tm-island-center');
  const islandBadgeEl = q('.tm-island-badge');
  const islandToastEl = q('.tm-hud-toast');
  const mobileHintEl = q('.tm-mobile-hint');
  const clipPreviewEl = q('.tm-clip-preview');
  const islandDrawerEl = q('.tm-island-drawer');
  const notesLabelEl = q('.tm-notes-label');
  const notesInput = q(`#${notesId}`);
  const selPopEl = q('.tm-sel-pop');
  const selPopBtn = q('.tm-sel-pop-btn');
  const snapCardEl = q('.tm-snap-card');
  const petRoomEl = q('.tm-pet-room');
  const wheelLayer = q('.tm-wheel-layer');
  const wheelEl = q('.tm-wheel');
  const wheelWedgesEl = q('.tm-wheel-wedges');
  const wheelRayGroup = q('.tm-wheel-ray-group');
  const wheelRayLine = q('.tm-wheel-ray');
  const wheelRayDot = q('.tm-wheel-ray-dot');
  const wheelHubBtn = q('.tm-wheel-hub');
  const wheelSlicesEl = q('.tm-wheel-slices');
  const wheelSubEl = q('.tm-wheel-sub');
  const wheelHubLabel = q('.tm-wheel-hub-label');
  const petAnchor = q('.tm-pet-anchor');
  const petDockEl = q('.tm-pet-dock');
  const petBtn = q('.tm-pet-btn');
  const petCanvas = q('.tm-pet-canvas');
  const petCtx = petCanvas.getContext('2d');
  const petCoinTag = q('.tm-pet-coin-tag');
  const trayMicBtn = q('.tm-tray-mic');
  const clockEl = q('.tm-tb-clock');
  const tbHintEl = q('.tm-tb-hint');
  const guideProgressEl = q('.tm-guide-progress');
  const guideTaglineEl = q('.tm-guide-tagline');
  const questListEl = q('.tm-quest-list');
  const completeBannerEl = q('.tm-complete-banner');
  const compareCardEl = q('.tm-compare-card');
  const ctaCardEl = q('.tm-cta-card');
  const liveRegion = q('.tm-live-region');

  // Khởi tạo chấm màu CSSOM cho snippet code (không dùng inline style HTML).
  qa('.tm-swatch-dot').forEach(dot => {
    dot.style.setProperty('--swatch', dot.dataset.swatch || '#539bf5');
  });

  // Trạng thái UI nội bộ (không cần ghi vào kernel state mỗi khung hình).
  let petDockOpen = false;
  let rightHoldActive = false;
  let rightDownAt = 0;
  let subHoverTimer = null;
  let spaceHoldActive = false;
  let spaceDownAt = 0;
  let sliceDragActive = false;
  let activeSubChoice = null;
  let suppressNextWheelClick = false;
  let suppressClickTimer = null;
  let selInspectTimer = null;
  let pendingSelectionText = '';
  let dragWinState = null;
  let wheelReturnFocusEl = null;
  let wheelWasOpen = false;
  let lastSlicePointerType = 'mouse';
  let drawerRenderedTab = '';
  let drawerRenderedLang = '';
  let drawerClipKey = '';
  let petFrame = 0;
  let petLastFrameAt = 0;
  let petWalkX = kernel.getState().pet.x;
  let petWalkDir = 1;
  let petPatrolIdleUntil = 0;
  let rafId = 0;
  let roomPetCanvas = null;
  let roomPetCtx = null;
  let roomPetX = 48;
  let roomPetDir = 1;
  let roomPetFrame = 0;
  let roomLastFrameAt = 0;
  let roomPatrolIdleUntil = 0;
  let roomRafId = 0;
  let lastRoomKey = '';
  let compareDismissedKey = '';
  let compareRenderedKey = '';
  let inViewport = true;
  let lastLang = '';
  let lastPreset = '';
  let lastTheme = '';
  let lastCtaKey = '';
  let lastQuestKey = '';
  const copyTimers = new Map();
  const winEls = new Map(Array.from(qa('.tm-win'), el => [el.dataset.win, el]));
  const tbWinBtns = new Map(Array.from(qa('[data-focus-win]'), el => [el.dataset.focusWin, el]));
  const playBtnEl = q('[data-action="toggle-media"]');
  const dlBtnEl = q('[data-action="start-download"]');
  const dlBarEl = q('.tm-dl-bar');
  const dlFillEl = q('.tm-dl-fill');
  const lyricLineEl = q('.tm-lyric-line');

  function updatePetDockEdge() {
    petDockEl.dataset.edge = petWalkX < 28 ? 'left' : petWalkX > 72 ? 'right' : 'center';
  }

  function drawPetOnce(st = kernel.getState()) {
    if (!st.enabledApps['desktop-pet']) return;
    petAnchor.style.setProperty('--pet-x', `${petWalkX.toFixed(1)}%`);
    updatePetDockEdge();
    renderPetSprite(petCtx, atlasImg, { ...st.pet, dir: petWalkDir }, petFrame);
  }

  function drawRoomPetOnce(st = kernel.getState(), animOverride = '') {
    if (!roomPetCanvas || !roomPetCtx || !st.enabledApps['desktop-pet'] || !st.pet.roomOpen) return;
    roomPetCanvas.style.setProperty('--room-pet-x', `${roomPetX.toFixed(1)}%`);
    const anim = animOverride || st.pet.anim;
    renderPetSprite(roomPetCtx, atlasImg, { ...st.pet, anim, dir: roomPetDir }, roomPetFrame);
  }

  function resetWheelRay() {
    if (!wheelRayLine || !wheelRayDot || !wheelRayGroup) return;
    wheelRayLine.setAttribute('x2', '122');
    wheelRayLine.setAttribute('y2', '122');
    wheelRayDot.setAttribute('cx', '122');
    wheelRayDot.setAttribute('cy', '122');
    wheelRayGroup.dataset.active = 'false';
  }

  function updateWheelRayToClient(clientX, clientY) {
    if (!wheelRayLine || !wheelRayDot || !wheelRayGroup) return;
    const rect = wheelEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const vx = ((clientX - rect.left) / rect.width) * 244;
    const vy = ((clientY - rect.top) / rect.height) * 244;
    const dx = vx - 122;
    const dy = vy - 122;
    const dist = Math.hypot(dx, dy);
    if (dist < 12) {
      resetWheelRay();
      return;
    }
    const len = Math.min(dist, 114);
    const tx = 122 + (dx / dist) * len;
    const ty = 122 + (dy / dist) * len;
    wheelRayLine.setAttribute('x2', tx.toFixed(1));
    wheelRayLine.setAttribute('y2', ty.toFixed(1));
    wheelRayDot.setAttribute('cx', tx.toFixed(1));
    wheelRayDot.setAttribute('cy', ty.toFixed(1));
    wheelRayGroup.dataset.active = 'true';
  }

  function updateWheelRayToSlice(idx) {
    if (!wheelRayLine || !wheelRayDot || !wheelRayGroup) return;
    if (idx < 0 || idx >= PIE_SLICES.length) {
      resetWheelRay();
      return;
    }
    const rad = (PIE_SLICES[idx].angleDeg * Math.PI) / 180;
    const len = 86;
    const tx = 122 + Math.cos(rad) * len;
    const ty = 122 + Math.sin(rad) * len;
    wheelRayLine.setAttribute('x2', tx.toFixed(1));
    wheelRayLine.setAttribute('y2', ty.toFixed(1));
    wheelRayDot.setAttribute('cx', tx.toFixed(1));
    wheelRayDot.setAttribute('cy', ty.toFixed(1));
    wheelRayGroup.dataset.active = 'true';
  }

  function syncSubChipHighlight() {
    wheelSubEl.querySelectorAll('.tm-sub-chip').forEach(btn => {
      const lit = Boolean(
        activeSubChoice &&
        btn.dataset.subSlice === activeSubChoice.sliceId &&
        Number(btn.dataset.subIdx) === activeSubChoice.subIdx
      );
      btn.classList.toggle('is-lit', lit);
    });
  }

  // Xây dựng 8 cung quạt SVG + 8 nút PieWheel (vị trí bằng CSS variables qua CSSOM).
  function buildWheelDom(lang) {
    const str = t(lang);
    if (wheelWedgesEl) {
      wheelWedgesEl.innerHTML = PIE_SLICES.map((sl, idx) => {
        const d = buildSectorPath(122, 122, 42, 114, sl.angleDeg - 21.1, sl.angleDeg + 21.1);
        return `<path class="tm-wheel-wedge tm-wedge-${sl.accent}" data-wedge-idx="${idx}" data-wedge-id="${sl.id}" d="${d}"/>`;
      }).join('');
    }
    wheelSlicesEl.innerHTML = PIE_SLICES.map((sl, idx) => {
      const meta = str.slices[sl.id];
      return `<button type="button" class="tm-slice tm-slice-${sl.accent}" role="menuitem" data-slice-idx="${idx}" data-slice-id="${sl.id}">
        ${svgIcon(sl.icon)}
        <span>${esc(meta.short)}</span>
      </button>`;
    }).join('');
    qa('.tm-slice').forEach((btn, idx) => {
      const rad = (PIE_SLICES[idx].angleDeg * Math.PI) / 180;
      const radius = 86;
      btn.style.setProperty('--sx', `${Math.round(Math.cos(rad) * radius)}px`);
      btn.style.setProperty('--sy', `${Math.round(Math.sin(rad) * radius)}px`);
    });
  }

  function renderSubChips(state) {
    const idx = state.wheel.activeSlice;
    if (idx < 0 || !state.wheel.subOpen) {
      wheelSubEl.hidden = true;
      activeSubChoice = null;
      return;
    }
    const sl = PIE_SLICES[idx];
    const meta = t(state.lang).slices[sl.id];
    // Lật vòng phụ lên trên với 3 cánh nửa trên (10h, 12h, 2h) để người dùng di chuột tới không bị băng qua cánh 6h.
    const isTopHalf = Math.sin((sl.angleDeg * Math.PI) / 180) < -0.1;
    wheelSubEl.dataset.pos = isTopHalf ? 'top' : 'bottom';
    wheelSubEl.hidden = false;
    wheelSubEl.innerHTML = meta.sub.map((label, subIdx) =>
      `<button type="button" class="tm-sub-chip" role="menuitem" data-sub-slice="${sl.id}" data-sub-idx="${subIdx}">${esc(label)}</button>`
    ).join('');
    syncSubChipHighlight();
  }

  function renderPresets(state) {
    if (lastLang === state.lang && lastPreset === state.preset && presetsEl.childElementCount) return;
    const str = t(state.lang);
    const keys = ['suite', 'piewheel', 'dynamic-island', 'desktop-pet'];
    presetsEl.innerHTML = keys.map(k => {
      const active = state.preset === k;
      return `<button type="button" role="tab" class="tm-preset-tab${active ? ' is-active' : ''}" aria-selected="${active}" data-preset="${k}">${esc(str.apps[k].label)}</button>`;
    }).join('');
  }

  function renderIslandToastOnly(state) {
    if (state.island.toast) {
      islandToastEl.hidden = false;
      islandToastEl.dataset.kind = state.island.toast.kind || 'info';
      islandToastEl.textContent = state.island.toast.message;
    } else {
      islandToastEl.hidden = true;
    }
  }

  function renderIslandPillOnly(state) {
    if (!state.enabledApps['dynamic-island']) return;
    const str = t(state.lang);
    let centerHtml = '';
    let badgeText = '';
    if (state.focus.active) {
      centerHtml = `${svgIcon('clock')}<span>${esc(state.focus.label || str.controls.focusRunning)}</span>`;
      badgeText = fmtCountdown(state.focus.remainingSec);
    } else if (state.media.download.active) {
      centerHtml = `${svgIcon('download')}<span>${esc(state.media.download.file)}</span>`;
      badgeText = `${state.media.download.progress}%`;
    } else if (state.media.playing) {
      const track = DEMO_TRACKS[state.media.trackIndex] || DEMO_TRACKS[0];
      const lyrics = state.lang === 'en' ? track.lyricsEn : track.lyrics;
      centerHtml = `${svgIcon('music')}<span class="tm-island-lyric">${esc(lyrics[state.media.lyricIndex])}</span>`;
      badgeText = 'LIVE';
    } else {
      centerHtml = `${svgIcon('island')}<span>${esc(str.island.ready)}</span>`;
      badgeText = state.mic.muted ? 'MUTE' : (state.ghostMode ? 'GHOST' : (state.dnd ? 'DND' : 'WIN'));
    }
    islandCenterBtn.setAttribute('aria-expanded', String(state.island.expanded));
    islandCenterBtn.innerHTML = centerHtml;
    islandBadgeEl.textContent = badgeText;
  }

  function patchIslandDrawerInPlace(state, str, tab) {
    if (tab === 'quick') {
      const micPill = islandDrawerEl.querySelector('[data-action="toggle-mic"]');
      if (micPill) {
        micPill.classList.toggle('is-on', state.mic.muted);
        micPill.setAttribute('aria-pressed', String(state.mic.muted));
        micPill.innerHTML = `${svgIcon(state.mic.muted ? 'micOff' : 'mic')}<span>${esc(state.mic.muted ? str.controls.micOff : str.controls.micOn)}</span>`;
      }
      const dndPill = islandDrawerEl.querySelector('[data-action="toggle-dnd"]');
      if (dndPill) {
        dndPill.classList.toggle('is-on', state.dnd);
        dndPill.setAttribute('aria-pressed', String(state.dnd));
      }
      const ghostPill = islandDrawerEl.querySelector('[data-action="toggle-ghost"]');
      if (ghostPill) {
        ghostPill.classList.toggle('is-on', state.ghostMode);
        ghostPill.setAttribute('aria-pressed', String(state.ghostMode));
      }
      const bodyEl = islandDrawerEl.querySelector('.tm-isl-body');
      let logEl = islandDrawerEl.querySelector('.tm-note-log');
      if (state.quickNotes.length) {
        if (!logEl && bodyEl) {
          logEl = document.createElement('ul');
          logEl.className = 'tm-note-log';
          bodyEl.appendChild(logEl);
        }
        if (logEl) logEl.innerHTML = state.quickNotes.map(n => `<li>${esc(n)}</li>`).join('');
      } else if (logEl) {
        logEl.remove();
      }
      return;
    }
    if (tab === 'clip') {
      const nextKey = state.clipboard.history.join('\x1f');
      if (nextKey !== drawerClipKey) {
        drawerClipKey = nextKey;
        const listEl = islandDrawerEl.querySelector('.tm-clip-list');
        if (listEl) {
          listEl.innerHTML = state.clipboard.history.map(item =>
            `<button type="button" class="tm-clip-item" data-copy="${esc(item)}"><code>${esc(item)}</code><span>${esc(str.controls.copy)}</span></button>`
          ).join('');
        }
      }
      return;
    }
    const track = DEMO_TRACKS[state.media.trackIndex] || DEMO_TRACKS[0];
    const lyrics = state.lang === 'en' ? track.lyricsEn : track.lyrics;
    const btn = islandDrawerEl.querySelector('[data-action="toggle-media"]');
    if (btn) btn.innerHTML = `${svgIcon(state.media.playing ? 'pause' : 'play')}<span>${esc(state.media.playing ? str.controls.pause : str.controls.play)}</span>`;
    const box = islandDrawerEl.querySelector('.tm-isl-lyric-box');
    if (box) box.textContent = lyrics[state.media.lyricIndex];
  }

  function renderIsland(state) {
    const str = t(state.lang);
    const enabled = state.enabledApps['dynamic-island'];
    desktopEl.dataset.islandEnabled = String(enabled);
    desktopEl.dataset.islandOpen = String(Boolean(enabled && state.island.expanded));
    islandAnchor.hidden = !enabled;
    // HUD toast luôn cập nhật kể cả khi preset chỉ bật PieWheel hoặc Desktop Pet.
    renderIslandToastOnly(state);
    if (!enabled) {
      drawerRenderedTab = '';
      return;
    }

    islandEl.classList.toggle('is-ghost', state.ghostMode);
    islandEl.classList.toggle('is-expanded', state.island.expanded);
    islandEl.classList.toggle('is-mic-muted', state.mic.muted);

    islandMicBtn.setAttribute('aria-pressed', String(state.mic.muted));
    islandMicBtn.setAttribute('aria-label', state.mic.muted ? str.controls.micOff : str.controls.micOn);
    islandMicBtn.setAttribute('title', state.mic.muted ? str.controls.micOff : str.controls.micOn);
    islandMicBtn.innerHTML = `${svgIcon(state.mic.muted ? 'micOff' : 'mic')}<span class="tm-mic-dot"></span>`;

    // Trung tâm viên thuốc ưu tiên: Tập trung > Tải tệp > Nhạc + Lyrics > Sẵn sàng.
    renderIslandPillOnly(state);

    // Clipboard Mini Preview.
    const prev = state.clipboard.preview;
    if (prev && !state.island.expanded) {
      clipPreviewEl.hidden = false;
      if (prev.kind === 'color') {
        clipPreviewEl.innerHTML = `
          <span class="tm-prev-swatch"></span>
          <div class="tm-prev-info"><small>${esc(str.island.colorLabel)}</small><strong>${esc(prev.hex)}</strong></div>
          <button type="button" class="tm-mini-btn" data-action="dismiss-preview">${esc(str.controls.close)}</button>`;
        const sw = clipPreviewEl.querySelector('.tm-prev-swatch');
        if (sw) sw.style.setProperty('--swatch', prev.hex);
      } else if (prev.kind === 'math') {
        clipPreviewEl.innerHTML = `
          <div class="tm-prev-info"><small>${esc(str.island.mathLabel)}</small><strong>${esc(prev.raw)} = ${esc(prev.value)}</strong></div>
          <button type="button" class="tm-mini-btn" data-copy-result="${esc(prev.value)}">${esc(str.controls.copy)}</button>`;
      } else if (prev.kind === 'translate') {
        clipPreviewEl.innerHTML = `
          <div class="tm-prev-info"><small>${esc(str.island.translateLabel)}</small><strong>${esc(prev.raw)} → ${esc(prev.translated)}</strong></div>
          <button type="button" class="tm-mini-btn" data-action="dismiss-preview">${esc(str.controls.close)}</button>`;
      } else if (prev.kind === 'text') {
        clipPreviewEl.innerHTML = `
          <div class="tm-prev-info"><small>${esc(str.island.selectionLabel)}</small><strong>${esc(prev.excerpt || prev.raw)}</strong></div>
          <button type="button" class="tm-mini-btn" data-action="dismiss-preview">${esc(str.controls.close)}</button>`;
      }
    } else {
      clipPreviewEl.hidden = true;
    }

    // Ngăn kéo mở rộng Dynamic Island (3 tab: Nhanh / Clipboard / Nhạc) — vá tại chỗ để không làm đứt bộ gõ IME.
    islandDrawerEl.hidden = !state.island.expanded;
    if (!state.island.expanded) {
      drawerRenderedTab = '';
      return;
    }

    const tab = state.island.tab || 'quick';
    if (drawerRenderedTab === tab && drawerRenderedLang === state.lang && islandDrawerEl.childElementCount) {
      patchIslandDrawerInPlace(state, str, tab);
      return;
    }

    const tabsHtml = ['quick', 'clip', 'music'].map(k =>
      `<button type="button" role="tab" aria-selected="${tab === k}" class="tm-isl-tab${tab === k ? ' is-active' : ''}" data-island-tab="${k}">${esc(str.island.tabs[k])}</button>`
    ).join('');

    let bodyHtml = '';
    if (tab === 'quick') {
      bodyHtml = `
        <div class="tm-toggles-grid">
          <button type="button" class="tm-toggle-pill${state.mic.muted ? ' is-on' : ''}" aria-pressed="${state.mic.muted}" data-action="toggle-mic">${svgIcon(state.mic.muted ? 'micOff' : 'mic')}<span>${esc(state.mic.muted ? str.controls.micOff : str.controls.micOn)}</span></button>
          <button type="button" class="tm-toggle-pill${state.dnd ? ' is-on' : ''}" aria-pressed="${state.dnd}" data-action="toggle-dnd">${svgIcon('bellOff')}<span>DND</span></button>
          <button type="button" class="tm-toggle-pill" data-action="island-snaplens">${svgIcon('lens')}<span>SnapLens</span></button>
          <button type="button" class="tm-toggle-pill${state.ghostMode ? ' is-on' : ''}" aria-pressed="${state.ghostMode}" data-action="toggle-ghost">${svgIcon('eyeOff')}<span>Ghost</span></button>
        </div>
        <form class="tm-capture-form" data-action="quick-capture">
          <label class="tm-sr-only" for="${captureId}">${esc(str.island.captureTitle)}</label>
          <input id="${captureId}" class="tm-capture-in" type="text" maxlength="100" placeholder="${esc(str.controls.quickNotePlaceholder)}">
          <button type="submit" class="tm-mini-btn tm-mini-accent">${esc(str.controls.quickNoteSend)}</button>
        </form>
        ${state.quickNotes.length ? `<ul class="tm-note-log">${state.quickNotes.map(n => `<li>${esc(n)}</li>`).join('')}</ul>` : ''}`;
    } else if (tab === 'clip') {
      drawerClipKey = state.clipboard.history.join('\x1f');
      bodyHtml = `<div class="tm-clip-list">${state.clipboard.history.map(item =>
        `<button type="button" class="tm-clip-item" data-copy="${esc(item)}"><code>${esc(item)}</code><span>${esc(str.controls.copy)}</span></button>`
      ).join('')}</div>`;
    } else {
      const track = DEMO_TRACKS[state.media.trackIndex] || DEMO_TRACKS[0];
      const lyrics = state.lang === 'en' ? track.lyricsEn : track.lyrics;
      bodyHtml = `
        <div class="tm-isl-music">
          <div><strong>${esc(track.title)}</strong><small>${esc(track.artist)}</small></div>
          <button type="button" class="tm-mini-btn tm-mini-accent" data-action="toggle-media">${svgIcon(state.media.playing ? 'pause' : 'play')}<span>${esc(state.media.playing ? str.controls.pause : str.controls.play)}</span></button>
        </div>
        <p class="tm-isl-lyric-box">${esc(lyrics[state.media.lyricIndex])}</p>`;
    }
    islandDrawerEl.innerHTML = `<div class="tm-isl-tabs" role="tablist">${tabsHtml}</div><div class="tm-isl-body">${bodyHtml}</div>`;
    drawerRenderedTab = tab;
    drawerRenderedLang = state.lang;
  }

  function updateWindowStateBadge(el, w, str) {
    const stateBadge = el.querySelector('.tm-win-state-badge');
    if (!stateBadge) return;
    const parts = [];
    if (w.snap && w.snap !== 'normal' && str.controls.snapBadges?.[w.snap]) {
      parts.push(str.controls.snapBadges[w.snap]);
    }
    if (w.opacity < 100) parts.push(`${w.opacity}%`);
    if (parts.length) {
      stateBadge.hidden = false;
      stateBadge.textContent = parts.join(' · ');
    } else {
      stateBadge.hidden = true;
    }
  }

  function renderWindows(state) {
    const str = t(state.lang);
    for (const [id, el] of winEls) {
      const w = state.windows[id];
      if (!w) continue;
      el.classList.toggle('is-active', state.activeWindow === id);
      el.classList.toggle('is-pinned', w.pinned);
      el.dataset.snap = w.snap;
      el.style.setProperty('--wx', `${w.x}%`);
      el.style.setProperty('--wy', `${w.y}%`);
      el.style.setProperty('--ww', `${w.w}%`);
      el.style.setProperty('--wh', `${w.h}%`);
      el.style.setProperty('--wz', String(w.pinned ? w.z + 40 : w.z));
      el.style.setProperty('--wop', String(w.opacity / 100));

      const titleEl = el.querySelector('.tm-win-title-text');
      if (titleEl) titleEl.textContent = str.windows[id].title;
      const pinBadge = el.querySelector('.tm-pin-badge');
      if (pinBadge) pinBadge.hidden = !w.pinned;
      updateWindowStateBadge(el, w, str);

      // Nhãn nút điều khiển cửa sổ (a11y).
      el.querySelectorAll('.tm-wc').forEach(btn => {
        const act = btn.dataset.winAct;
        const map = {
          'snap-left': str.controls.snapLeft,
          'snap-right': str.controls.snapRight,
          maximize: str.controls.maximize,
          pin: w.pinned ? str.controls.unpin : str.controls.pin
        };
        if (map[act]) {
          btn.setAttribute('aria-label', map[act]);
          btn.setAttribute('title', map[act]);
        }
        if (act === 'pin') btn.setAttribute('aria-pressed', String(w.pinned));
      });
    }

    // Đồng bộ nội dung cửa sổ Ghi chú không làm mất con trỏ khi người dùng đang gõ.
    if (document.activeElement !== notesInput && notesInput.value !== state.windows.notes.text) {
      notesInput.value = state.windows.notes.text;
    }
    q('.tm-notes-helper').textContent = str.windows.notes.helper;
    q('.tm-code-helper').textContent = str.windows.code.helper;
    q('.tm-media-helper').textContent = str.windows.media.helper;

    // Nút media & thanh tiến trình tải giả lập.
    playBtnEl.innerHTML = `${svgIcon(state.media.playing ? 'pause' : 'play')}<span>${esc(state.media.playing ? str.controls.pause : str.controls.play)}</span>`;
    const dl = state.media.download;
    dlBtnEl.disabled = dl.active;
    dlBtnEl.innerHTML = `${svgIcon('download')}<span>${esc(dl.active ? `${str.controls.downloading} ${dl.progress}%` : dl.done ? str.controls.downloadDone : str.controls.startDownload)}</span>`;
    dlBarEl.hidden = !dl.active && !dl.done;
    dlFillEl.style.setProperty('--dl-pct', `${dl.progress}%`);

    const track = DEMO_TRACKS[state.media.trackIndex] || DEMO_TRACKS[0];
    const lyrics = state.lang === 'en' ? track.lyricsEn : track.lyrics;
    lyricLineEl.textContent = state.media.playing ? lyrics[state.media.lyricIndex] : `${track.title} · ${track.artist}`;

    // Thanh tác vụ làm nổi cửa sổ đang chọn & nhãn song ngữ.
    for (const [id, btn] of tbWinBtns) {
      btn.classList.toggle('is-active', id === state.activeWindow);
      btn.setAttribute('aria-label', str.windows[id].title);
      btn.setAttribute('title', str.windows[id].title);
    }

    // Thẻ SnapLens nổi.
    if (state.snapCard) {
      snapCardEl.hidden = false;
      snapCardEl.innerHTML = `
        <div class="tm-snap-head"><strong>${svgIcon('lens')}${esc(state.snapCard.title)}</strong>
        <button type="button" class="tm-mini-btn" data-action="dismiss-snap">${esc(str.controls.close)}</button></div>
        <p>${esc(state.snapCard.body)}</p>`;
    } else {
      snapCardEl.hidden = true;
    }
  }

  function renderPetUi(state) {
    const str = t(state.lang);
    const enabled = state.enabledApps['desktop-pet'];
    petAnchor.hidden = !enabled;
    petRoomEl.hidden = !enabled || !state.pet.roomOpen;
    if (!enabled) return;

    petCoinTag.textContent = `${state.pet.coins} ${str.controls.coins}`;
    petBtn.setAttribute('aria-label', `${str.pet.name} (${state.pet.coins} ${str.controls.coins})`);
    petBtn.setAttribute('aria-expanded', String(petDockOpen));
    updatePetDockEdge();

    petDockEl.hidden = !petDockOpen;
    if (petDockOpen) {
      const focusLabel = state.focus.active
        ? `${str.controls.focusRunning} ${fmtCountdown(state.focus.remainingSec)}`
        : str.controls.focusButton;
      petDockEl.innerHTML = `
        <div class="tm-pet-dock-head">
          <strong>${esc(str.pet.name)}</strong>
          <span>${state.pet.coins} ${esc(str.controls.coins)}</span>
        </div>
        <div class="tm-pet-actions">
          <button type="button" class="tm-mini-btn" data-pet-act="pet">${svgIcon('heart')}<span>${esc(str.controls.petButton)}</span></button>
          <button type="button" class="tm-mini-btn" data-pet-act="feed">${svgIcon('spark')}<span>${esc(str.controls.feedButton)}</span></button>
          <button type="button" class="tm-mini-btn tm-mini-accent" data-pet-act="focus" ${state.focus.active ? 'disabled' : ''}>${svgIcon('clock')}<span>${esc(focusLabel)}</span></button>
          <button type="button" class="tm-mini-btn" data-pet-act="room">${svgIcon('home')}<span>${esc(str.controls.roomButton)}</span></button>
        </div>`;
    }

    if (state.pet.roomOpen) {
      const roomKey = [
        state.lang,
        state.pet.coins,
        state.pet.placedDecor.join(','),
        state.pet.unlockedDecor.join(','),
        state.pet.unlockedCosmetics.join(','),
        state.pet.equipped.head || '',
        state.pet.equipped.neck || '',
        state.pet.equipped.charm || '',
        state.pet.diary.length
      ].join('|');

      if (roomKey !== lastRoomKey || !petRoomEl.childElementCount) {
        lastRoomKey = roomKey;
        const placedNames = state.pet.placedDecor.map(id => str.pet.decors[id] || id).join(', ');
        const sceneAria = str.pet.roomSceneLabel(placedNames);
        const cosmeticBtns = COSMETIC_CATALOG.map(c => {
          const unlocked = state.pet.unlockedCosmetics.includes(c.id);
          const equipped = state.pet.equipped[c.slot] === c.id;
          const label = str.pet.cosmetics[c.id] || c.id;
          const suffix = equipped ? ' ✓' : unlocked ? '' : ` (${c.price} ${str.controls.coins})`;
          return `<button type="button" class="tm-chip${equipped ? ' tm-chip-primary' : ''}" aria-pressed="${equipped}" data-cosmetic="${c.id}">${esc(label + suffix)}</button>`;
        }).join('');
        const decorBtns = DECOR_CATALOG.map(d => {
          const unlocked = state.pet.unlockedDecor.includes(d.id);
          const placed = state.pet.placedDecor.includes(d.id);
          const label = str.pet.decors[d.id] || d.id;
          const suffix = placed ? ' ✓' : unlocked ? '' : ` (${d.price} ${str.controls.coins})`;
          return `<button type="button" class="tm-chip${placed ? ' tm-chip-primary' : ''}" aria-pressed="${placed}" data-decor="${d.id}">${esc(label + suffix)}</button>`;
        }).join('');
        const diaryItems = state.pet.diary.length
          ? `<ul class="tm-room-diary">${state.pet.diary.slice(0, 4).map(d => `<li><span>${esc(d.label || d.at || str.pet.name)}</span><strong>+${d.coins ?? d.reward ?? 10} ${esc(str.controls.coins)}</strong></li>`).join('')}</ul>`
          : `<small class="tm-room-diary-empty">${esc(str.pet.diaryEmpty)}</small>`;
        petRoomEl.innerHTML = `
          <div class="tm-room-head">
            <strong>${svgIcon('home')}${esc(str.pet.roomTitle)}</strong>
            <span class="tm-room-coins">${state.pet.coins} ${esc(str.controls.coins)}</span>
            <button type="button" class="tm-mini-btn" data-action="close-room">${esc(str.controls.close)}</button>
          </div>
          <div class="tm-room-stage">
            ${buildRoomSvg(state.pet.placedDecor, sceneAria)}
            <canvas class="tm-room-pet-canvas" width="64" height="64" aria-hidden="true"></canvas>
          </div>
          <div class="tm-room-group"><small>${state.lang === 'en' ? 'Cosmetics' : 'Phụ kiện trên người'}</small><div class="tm-quick-chips">${cosmeticBtns}</div></div>
          <div class="tm-room-group"><small>${state.lang === 'en' ? 'Room Decor' : 'Trang trí phòng'}</small><div class="tm-quick-chips">${decorBtns}</div></div>
          <div class="tm-room-group"><small>${esc(str.pet.diaryTitle)}</small>${diaryItems}</div>`;
        roomPetCanvas = petRoomEl.querySelector('.tm-room-pet-canvas');
        roomPetCtx = roomPetCanvas ? roomPetCanvas.getContext('2d') : null;
      }
      drawRoomPetOnce(state);
    } else {
      roomPetCanvas = null;
      roomPetCtx = null;
      lastRoomKey = '';
    }
    syncRoomLoop();
    if (prefersReducedMotion()) drawPetOnce(state);
  }

  function renderWheel(state) {
    const str = t(state.lang);
    const enabled = state.enabledApps.piewheel;
    const isOpen = Boolean(enabled && state.wheel.open);
    openWheelBtn.hidden = !enabled;
    tbWheelBtn.hidden = !enabled;
    wheelLayer.hidden = !isOpen;

    if (!isOpen) {
      activeSubChoice = null;
      sliceDragActive = false;
      resetWheelRay();
      if (wheelWasOpen) {
        wheelWasOpen = false;
        if (wheelReturnFocusEl && document.contains(wheelReturnFocusEl) && (wheelLayer.contains(document.activeElement) || document.activeElement === document.body)) {
          wheelReturnFocusEl.focus({ preventScroll: true });
        }
        wheelReturnFocusEl = null;
      }
      return;
    }

    hideSelectionPop();
    if (!wheelWasOpen) {
      wheelWasOpen = true;
      resetWheelRay();
      wheelReturnFocusEl = document.activeElement instanceof HTMLElement ? document.activeElement : desktopEl;
      if (!rightHoldActive) wheelHubBtn.focus({ preventScroll: true });
    }

    const w = desktopEl.clientWidth;
    const h = desktopEl.clientHeight;
    if (w >= 768 && h > 0) {
      const rawX = (state.wheel.x / 100) * w;
      const rawY = (state.wheel.y / 100) * h;
      const padX = Math.min(152, w / 2);
      const padTop = Math.min(168, h / 2);
      const padBottom = Math.min(186, h / 2);
      const cx = Math.max(padX, Math.min(w - padX, rawX));
      const cy = Math.max(padTop, Math.min(h - padBottom, rawY));
      wheelEl.style.setProperty('--px', `${Math.round(cx)}px`);
      wheelEl.style.setProperty('--py', `${Math.round(cy)}px`);
    } else {
      wheelEl.style.setProperty('--px', '50%');
      wheelEl.style.setProperty('--py', '50%');
    }

    const activeIdx = state.wheel.activeSlice;
    qa('.tm-slice').forEach((btn, idx) => {
      btn.classList.toggle('is-lit', idx === activeIdx);
    });
    qa('.tm-wheel-wedge').forEach((wedge, idx) => {
      wedge.classList.toggle('is-lit', idx === activeIdx);
    });
    wheelHubLabel.textContent = activeIdx >= 0 ? str.slices[PIE_SLICES[activeIdx].id].label : 'PieWheel';
    renderSubChips(state);
  }

  function renderSidebar(state) {
    const str = t(state.lang);
    const steps = getQuestSteps(state);
    const doneCount = steps.filter(s => s.done).length;
    const allDone = doneCount === steps.length && steps.length > 0;

    const questKey = `${state.lang}|${state.preset}|${state.completedSteps.join(',')}`;
    if (questKey !== lastQuestKey) {
      lastQuestKey = questKey;
      guideProgressEl.textContent = str.controls.stepProgress(doneCount, steps.length);
      guideTaglineEl.textContent = str.apps[state.preset]?.tagline || str.suiteDesc;
      questListEl.innerHTML = steps.map((s, idx) => `
      <li class="tm-quest-item${s.done ? ' is-done' : ''}">
        <span class="tm-quest-num">${s.done ? svgIcon('check') : idx + 1}</span>
        <div>
          <strong>${esc(s.title)}</strong>
          <p>${esc(s.hint)}</p>
        </div>
      </li>`).join('');

      completeBannerEl.hidden = !allDone;
      if (allDone) {
        completeBannerEl.innerHTML = `<strong>${esc(str.controls.allDoneTitle)}</strong><p>${esc(str.controls.allDoneBody)}</p>`;
      }
    }

    // Thẻ so sánh chuyển đổi Bản Web TRYME vs Bản Windows gốc khi hoàn thành 100% Storyboard.
    const completeKey = `${state.preset}|${doneCount}`;
    const showCompare = allDone && compareDismissedKey !== completeKey;
    compareCardEl.hidden = !showCompare;
    if (showCompare) {
      const renderKey = `${state.lang}|${completeKey}`;
      if (renderKey !== compareRenderedKey) {
        compareRenderedKey = renderKey;
        const cmp = str.compare;
        const primarySlug = state.preset === 'suite'
          ? (['piewheel', 'dynamic-island', 'desktop-pet'].find(k => downloads[k]?.downloadUrl) || 'piewheel')
          : state.preset;
        const info = downloads[primarySlug] || {};
        const href = safeHref(info.downloadUrl || info.pageUrl || info.repoUrl || '#');
        const isExternal = isExternalHref(href);
        const ctaText = info.downloadUrl ? cmp.ctaDownload : cmp.ctaRepo;
        compareCardEl.setAttribute('aria-label', cmp.ariaLabel);
        compareCardEl.innerHTML = `
          <div class="tm-compare-head">
            <strong>${esc(cmp.title)}</strong>
            <button type="button" class="tm-mini-btn tm-compare-close" data-action="dismiss-compare" aria-label="${esc(str.controls.close)}">${svgIcon('close')}</button>
          </div>
          <div class="tm-compare-grid">
            <div class="tm-compare-col is-web">
              <strong>${esc(cmp.webTitle)}</strong>
              <small>${esc(cmp.webSub)}</small>
              <ul>${cmp.webPoints.map(p => `<li>${esc(p)}</li>`).join('')}</ul>
            </div>
            <div class="tm-compare-col is-native">
              <strong>${esc(cmp.nativeTitle)}</strong>
              <small>${esc(cmp.nativeSub)}</small>
              <ul>${cmp.nativePoints.map(p => `<li>${esc(p)}</li>`).join('')}</ul>
            </div>
          </div>
          <a class="tm-cta-link tm-compare-cta" href="${esc(href)}" data-tryme-dl="${esc(primarySlug)}"${isExternal ? ' target="_blank" rel="noopener noreferrer"' : ''}>
            ${svgIcon(info.downloadUrl ? 'download' : 'chevronRight')}<span>${esc(ctaText)}</span>
          </a>`;
      }
    }

    // Thẻ CTA tải thật tương ứng preset đang chọn (chỉ cập nhật khi preset/ngôn ngữ thay đổi).
    const ctaKey = `${state.lang}|${state.preset}`;
    if (ctaKey !== lastCtaKey) {
      lastCtaKey = ctaKey;
      const cardKeys = state.preset === 'suite' ? ['piewheel', 'dynamic-island', 'desktop-pet'] : [state.preset];
      const itemsHtml = cardKeys.map(slug => {
        const info = downloads[slug] || {};
        const name = info.name || str.apps[slug]?.short || slug;
        const version = info.version ? `v${String(info.version).replace(/^v/i, '')}` : '';
        const href = safeHref(info.downloadUrl || info.pageUrl || info.repoUrl || '#');
        const isExternal = isExternalHref(href);
        const btnText = info.downloadUrl ? str.controls.downloadReal : str.controls.viewRepo;
        return `
        <div class="tm-dl-item">
          <div>
            <strong>${esc(name)}${version ? ` <small>${esc(version)}</small>` : ''}</strong>
            ${info.note ? `<p>${esc(info.note)}</p>` : ''}
          </div>
          <a class="tm-cta-link" href="${esc(href)}" data-tryme-dl="${esc(slug)}"${isExternal ? ' target="_blank" rel="noopener noreferrer"' : ''}>
            ${svgIcon(info.downloadUrl ? 'download' : 'chevronRight')}<span>${esc(btnText)}</span>
          </a>
        </div>`;
      }).join('');
      ctaCardEl.innerHTML = itemsHtml;
    }
  }

  function renderChrome(state) {
    const str = t(state.lang);
    root.dataset.theme = state.theme;
    root.dataset.preset = state.preset;
    tbWheelBtn.hidden = !state.enabledApps.piewheel;
    tbPetBtn.hidden = !state.enabledApps['desktop-pet'];
    if (lastLang !== state.lang || lastTheme !== state.theme) {
      themeBtn.innerHTML = svgIcon(state.theme === 'dark' ? 'sun' : 'moon');
      themeBtn.setAttribute('aria-label', str.controls.toggleTheme);
      themeBtn.setAttribute('title', str.controls.toggleTheme);
    }
    if (lastLang !== state.lang) {
      topbarEl.setAttribute('aria-label', str.controls.controlsToolbar);
      presetsEl.setAttribute('aria-label', str.controls.appsTabs);
      desktopEl.setAttribute('aria-label', str.controls.desktopRegion);
      sidebarEl.setAttribute('aria-label', str.controls.guideSidebar);
      notesLabelEl.textContent = str.controls.notesLabel;
      openWheelBtn.querySelector('span').textContent = str.controls.openWheel;
      openWheelBtn.setAttribute('title', str.controls.openWheelHint);
      resetBtn.setAttribute('aria-label', str.controls.resetSandbox);
      resetBtn.setAttribute('title', str.controls.resetSandbox);
      mobileHintEl.textContent = str.controls.mobileHint;
      selPopEl.setAttribute('aria-label', str.controls.sendToIslandAria);
      selPopBtn.setAttribute('aria-label', str.controls.sendToIslandAria);
      selPopBtn.querySelector('span').textContent = str.controls.sendToIsland;
      const modeKeys = ['upper', 'lower', 'ascii', 'json'];
      qa('[data-text-mode]').forEach(btn => {
        const i = modeKeys.indexOf(btn.dataset.textMode);
        if (i >= 0 && str.controls.textModes?.[i]) btn.textContent = str.controls.textModes[i];
      });
      qa('.tm-snippet [data-copy] span').forEach(sp => {
        if (!copyTimers.has(sp.parentElement)) sp.textContent = str.controls.copy;
      });
      buildWheelDom(state.lang);
    }
    trayMicBtn.innerHTML = svgIcon(state.mic.muted ? 'micOff' : 'mic');
    trayMicBtn.setAttribute('aria-label', state.mic.muted ? str.controls.micOff : str.controls.micOn);
    trayMicBtn.setAttribute('aria-pressed', String(state.mic.muted));
    trayMicBtn.classList.toggle('is-muted', state.mic.muted);
    tbHintEl.textContent = state.enabledApps.piewheel ? str.controls.openWheelHint : (str.apps[state.preset]?.tagline || str.suiteDesc);
  }

  function renderAll() {
    const state = kernel.getState();
    renderChrome(state);
    renderPresets(state);
    renderIsland(state);
    renderWindows(state);
    renderPetUi(state);
    renderWheel(state);
    renderSidebar(state);
    lastLang = state.lang;
    lastPreset = state.preset;
    lastTheme = state.theme;
  }

  // Khởi tạo ban đầu.
  clockEl.textContent = fmtClock(new Date());
  renderAll();

  // ---------- Đồng hồ, Focus Timer, Tải mẫu, Lyrics & Hoạt ảnh Desktop Pet ----------
  const secInterval = setInterval(() => {
    if (document.hidden) return;
    clockEl.textContent = fmtClock(new Date());
    const st = kernel.getState();
    if (st.focus.active) kernel.tickFocus();
    if (st.media.download.active) kernel.stepSampleDownload(24);
  }, 1000);

  const lyricInterval = setInterval(() => {
    if (document.hidden) return;
    if (kernel.getState().media.playing) kernel.advanceLyric();
  }, 3600);

  function stopPetLoop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  function stopRoomLoop() {
    if (roomRafId) {
      cancelAnimationFrame(roomRafId);
      roomRafId = 0;
    }
  }

  function shouldRunPetLoop() {
    return !prefersReducedMotion() && !document.hidden && inViewport && kernel.getState().enabledApps['desktop-pet'];
  }

  function shouldRunRoomLoop() {
    const st = kernel.getState();
    return Boolean(
      st.enabledApps['desktop-pet'] &&
      st.pet.roomOpen &&
      !prefersReducedMotion() &&
      !document.hidden &&
      inViewport &&
      roomPetCtx
    );
  }

  function animatePet(now) {
    if (!shouldRunPetLoop()) { rafId = 0; return; }
    rafId = requestAnimationFrame(animatePet);
    const st = kernel.getState();
    const animSpec = PET_ANIMATIONS[st.pet.anim] || PET_ANIMATIONS.idle;

    if (now - petLastFrameAt >= animSpec.durationMs) {
      petLastFrameAt = now;
      petFrame = (petFrame + 1) % 24;
      const isMobile = desktopEl.clientWidth > 0 && desktopEl.clientWidth < 768;
      // Tuần tra nhẹ nhàng dọc thanh taskbar khi đang rảnh (tắt trên mobile và lúc mở bảng điều khiển/focus).
      if (!isMobile && !petDockOpen && !st.pet.roomOpen && !st.focus.active && (st.pet.anim === 'idle' || st.pet.anim === 'walk')) {
        if (now > petPatrolIdleUntil) {
          petWalkX += petWalkDir * 0.55;
          if (petWalkX > 82) { petWalkX = 82; petWalkDir = -1; petPatrolIdleUntil = now + 2200; }
          if (petWalkX < 18) { petWalkX = 18; petWalkDir = 1; petPatrolIdleUntil = now + 2200; }
          petAnchor.style.setProperty('--pet-x', `${petWalkX.toFixed(1)}%`);
          updatePetDockEdge();
          renderPetSprite(petCtx, atlasImg, { ...st.pet, anim: 'walk', dir: petWalkDir }, petFrame);
          return;
        }
      }
      drawPetOnce(st);
    }
  }

  function animateRoomPet(now) {
    if (!shouldRunRoomLoop()) { roomRafId = 0; return; }
    roomRafId = requestAnimationFrame(animateRoomPet);
    const st = kernel.getState();
    const stepMs = now > roomPatrolIdleUntil ? 115 : 220;
    if (now - roomLastFrameAt >= stepMs) {
      roomLastFrameAt = now;
      roomPetFrame = (roomPetFrame + 1) % 24;
      if (now > roomPatrolIdleUntil) {
        roomPetX += roomPetDir * 1.45;
        if (roomPetX > 80) { roomPetX = 80; roomPetDir = -1; roomPatrolIdleUntil = now + 1500; }
        if (roomPetX < 20) { roomPetX = 20; roomPetDir = 1; roomPatrolIdleUntil = now + 1500; }
        drawRoomPetOnce(st, 'walk');
      } else {
        drawRoomPetOnce(st, st.pet.anim === 'happy' || st.pet.anim === 'eating' ? st.pet.anim : 'idle');
      }
    }
  }

  function syncPetLoop() {
    if (shouldRunPetLoop()) {
      if (!rafId) rafId = requestAnimationFrame(animatePet);
    } else {
      stopPetLoop();
      drawPetOnce();
    }
  }

  function syncRoomLoop() {
    if (shouldRunRoomLoop()) {
      if (!roomRafId) roomRafId = requestAnimationFrame(animateRoomPet);
    } else {
      stopRoomLoop();
      drawRoomPetOnce();
    }
  }

  drawPetOnce();
  const onVisChange = () => {
    syncPetLoop();
    syncRoomLoop();
  };
  document.addEventListener('visibilitychange', onVisChange);
  let io = null;
  if (typeof IntersectionObserver !== 'undefined') {
    io = new IntersectionObserver(entries => {
      inViewport = Boolean(entries[0]?.isIntersecting);
      syncPetLoop();
      syncRoomLoop();
    }, { threshold: 0.01 });
    io.observe(desktopEl);
  }
  syncPetLoop();
  syncRoomLoop();

  // ---------- Tương tác sự kiện (Delegated + Chuột phải PieWheel + Kéo cửa sổ + Bàn phím) ----------
  function toDesktopPct(clientX, clientY) {
    const rect = desktopEl.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / Math.max(1, rect.width)) * 100,
      y: ((clientY - rect.top) / Math.max(1, rect.height)) * 100
    };
  }

  function toWindowsPct(clientX, clientY) {
    const rect = windowsEl.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / Math.max(1, rect.width)) * 100,
      y: ((clientY - rect.top) / Math.max(1, rect.height)) * 100
    };
  }

  function clearDragState() {
    if (!dragWinState) return;
    dragWinState.el.classList.remove('is-dragging');
    try { dragWinState.bar.releasePointerCapture?.(dragWinState.pointerId); } catch {}
    dragWinState = null;
  }

  function hideSelectionPop() {
    pendingSelectionText = '';
    if (selPopEl) selPopEl.hidden = true;
  }

  function positionSelectionPop(anchorClientX, anchorClientY, fallbackRect) {
    selPopEl.hidden = false;
    const dRect = desktopEl.getBoundingClientRect();
    if (!dRect.width || !dRect.height) return;
    const popW = selPopEl.offsetWidth || 156;
    const popH = selPopEl.offsetHeight || 36;
    let x = anchorClientX - dRect.left - popW / 2;
    let y = anchorClientY - dRect.top - popH - 10;
    if (y < 52 && fallbackRect) {
      y = fallbackRect.bottom - dRect.top + 8;
    }
    const maxX = Math.max(8, dRect.width - popW - 8);
    const maxY = Math.max(52, dRect.height - popH - 56);
    x = Math.max(8, Math.min(maxX, x));
    y = Math.max(52, Math.min(maxY, y));
    selPopEl.style.setProperty('--sel-x', `${Math.round(x)}px`);
    selPopEl.style.setProperty('--sel-y', `${Math.round(y)}px`);
  }

  function isSelectableWinBody(node) {
    const el = node && (node.nodeType === 1 ? node : node.parentElement);
    if (!el || !root.contains(el)) return false;
    if (el.closest('button, a')) return false;
    return Boolean(el.closest('[data-win="notes"] .tm-win-body, [data-win="code"] .tm-win-body'));
  }

  function inspectTextSelection(e) {
    const st = kernel.getState();
    if (st.wheel.open || !st.enabledApps['dynamic-island']) {
      hideSelectionPop();
      return;
    }
    // 1. Bôi đen văn bản trực tiếp trong ô textarea Ghi chú.
    if (document.activeElement && selPopEl.contains(document.activeElement) && pendingSelectionText) {
      return;
    }

    const start = notesInput.selectionStart || 0;
    const end = notesInput.selectionEnd || 0;
    const notesHasSel = end > start && (document.activeElement === notesInput || (e && e.target === notesInput));
    if (notesHasSel) {
      const raw = notesInput.value.slice(start, end).trim();
      if (raw.length >= 2) {
        pendingSelectionText = raw.slice(0, 160);
        const nRect = notesInput.getBoundingClientRect();
        const usePtr = Boolean(
          e && typeof e.clientX === 'number' &&
          e.clientX >= nRect.left && e.clientX <= nRect.right &&
          e.clientY >= nRect.top && e.clientY <= nRect.bottom
        );
        const ax = usePtr ? e.clientX : (nRect.left + nRect.width / 2);
        const ay = usePtr ? e.clientY : (nRect.top + 24);
        positionSelectionPop(ax, ay, nRect);
        return;
      }
    }

    // 2. Bôi đen văn bản DOM trong cửa sổ Ghi chú hoặc Trình soạn Code.
    const sel = typeof window !== 'undefined' && window.getSelection ? window.getSelection() : null;
    if (sel && !sel.isCollapsed && sel.rangeCount > 0) {
      if (isSelectableWinBody(sel.anchorNode) && isSelectableWinBody(sel.focusNode)) {
        const raw = sel.toString().trim();
        if (raw.length >= 2) {
          const range = sel.getRangeAt(0);
          const rRect = range.getBoundingClientRect();
          if (rRect.width > 0 || rRect.height > 0) {
            pendingSelectionText = raw.slice(0, 160);
            positionSelectionPop(rRect.left + rRect.width / 2, rRect.top, rRect);
            return;
          }
        }
      }
    }

    hideSelectionPop();
  }

  function hitTestSubChip(clientX, clientY) {
    if (wheelSubEl.hidden) return null;
    const chips = wheelSubEl.querySelectorAll('.tm-sub-chip');
    for (const chip of chips) {
      const r = chip.getBoundingClientRect();
      if (clientX >= r.left - 3 && clientX <= r.right + 3 && clientY >= r.top - 3 && clientY <= r.bottom + 3) {
        return { sliceId: chip.dataset.subSlice, subIdx: Number(chip.dataset.subIdx) || 0 };
      }
    }
    return null;
  }

  function isPointInSubZone(clientX, clientY) {
    if (wheelSubEl.hidden) return false;
    const r = wheelSubEl.getBoundingClientRect();
    return clientX >= r.left - 14 && clientX <= r.right + 14 && clientY >= r.top - 14 && clientY <= r.bottom + 14;
  }

  function updateWheelPointer(clientX, clientY, { allowDragThrough = false } = {}) {
    updateWheelRayToClient(clientX, clientY);
    const st = kernel.getState();

    // Khi vòng phụ đang mở: cho phép kéo thẳng vào nút con trong .tm-wheel-sub mà không bị đổi cánh.
    const subHit = hitTestSubChip(clientX, clientY);
    if (subHit) {
      activeSubChoice = subHit;
      syncSubChipHighlight();
      return;
    }
    if (isPointInSubZone(clientX, clientY)) {
      if (activeSubChoice) {
        activeSubChoice = null;
        syncSubChipHighlight();
      }
      return;
    }

    const rect = wheelEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = clientX - cx;
    const dy = clientY - cy;
    const dist = Math.hypot(dx, dy);

    // Giữ nguyên cánh đang mở vòng phụ khi con trỏ đi qua hành lang hình thang từ nút cánh tới .tm-wheel-sub.
    if (st.wheel.subOpen && !wheelSubEl.hidden && st.wheel.activeSlice >= 0) {
      const sr = wheelSubEl.getBoundingClientRect();
      const activeBtn = wheelSlicesEl.querySelector(`.tm-slice[data-slice-idx="${st.wheel.activeSlice}"]`);
      const br = activeBtn ? activeBtn.getBoundingClientRect() : null;
      const sx = br ? (br.left + br.width / 2) : cx;
      const sy = br ? (br.top + br.height / 2) : cy;
      const isTopSub = wheelSubEl.dataset.pos === 'top';
      const edgeY = isTopSub ? sr.bottom : sr.top;
      const spanY = edgeY - sy;
      const inYCorridor = isTopSub
        ? (clientY <= sy + 24 && clientY >= sr.top - 14)
        : (clientY >= sy - 24 && clientY <= sr.bottom + 14);
      if (inYCorridor) {
        const t = Math.abs(spanY) > 1 ? Math.max(0, Math.min(1, (clientY - sy) / spanY)) : 1;
        const leftBound = (sx - 36) + ((sr.left - 18) - (sx - 36)) * t;
        const rightBound = (sx + 36) + ((sr.right + 18) - (sx + 36)) * t;
        if (clientX >= Math.min(leftBound, sr.left - 18) && clientX <= Math.max(rightBound, sr.right + 18)) {
          if (activeSubChoice) {
            activeSubChoice = null;
            syncSubChipHighlight();
          }
          return;
        }
      }
    }

    if (activeSubChoice) {
      activeSubChoice = null;
      syncSubChipHighlight();
    }

    const idx = resolveSliceFromDelta(dx, dy, 24);
    const prev = st.wheel.activeSlice;
    if (idx !== prev) {
      if (subHoverTimer) { clearTimeout(subHoverTimer); subHoverTimer = null; }
      const openSubNow = allowDragThrough && idx >= 0 && dist > rect.width * 0.34;
      piePlugin.setHover(idx, openSubNow);
      if (idx >= 0 && !openSubNow) {
        subHoverTimer = setTimeout(() => {
          subHoverTimer = null;
          if (kernel.getState().wheel.open && kernel.getState().wheel.activeSlice === idx) {
            piePlugin.setHover(idx, true);
          }
        }, 160);
      }
    } else if (allowDragThrough && idx >= 0 && !st.wheel.subOpen && dist > rect.width * 0.34) {
      if (subHoverTimer) { clearTimeout(subHoverTimer); subHoverTimer = null; }
      piePlugin.setHover(idx, true);
    }
  }

  const onContextMenu = e => {
    if (!kernel.getState().enabledApps.piewheel) return;
    if (e.target.closest('input, textarea, .tm-island, .tm-pet-anchor, .tm-pet-room, .tm-snap-card, .tm-taskbar')) return;
    e.preventDefault();
  };

  const onPointerDown = e => {
    // Giữ vùng bôi đen không bị hủy khi bấm nút nổi .tm-sel-pop.
    if (e.target.closest('.tm-sel-pop')) {
      e.preventDefault();
      return;
    }

    const sliceBtn = e.target.closest('.tm-slice');
    if (sliceBtn) {
      lastSlicePointerType = e.pointerType || 'mouse';
      // Hỗ trợ kéo chuột trái xuyên từ cánh PieWheel sang vòng phụ .tm-wheel-sub (không ảnh hưởng chạm 2 bước trên mobile).
      if (e.button === 0 && lastSlicePointerType !== 'touch' && kernel.getState().wheel.open) {
        const idx = Number(sliceBtn.dataset.sliceIdx);
        sliceDragActive = true;
        activeSubChoice = null;
        if (subHoverTimer) { clearTimeout(subHoverTimer); subHoverTimer = null; }
        piePlugin.setHover(idx, true);
        updateWheelRayToClient(e.clientX, e.clientY);
        return;
      }
    }

    // 1. Giữ chuột phải trên vùng nền desktop (tránh nút điều khiển / ô nhập / sidebar) → mở PieWheel ngay tại con trỏ.
    if (
      e.button === 2 &&
      kernel.getState().enabledApps.piewheel &&
      desktopEl.contains(e.target) &&
      !e.target.closest('input, textarea, button, a, .tm-island, .tm-pet-anchor, .tm-pet-room, .tm-snap-card, .tm-taskbar')
    ) {
      e.preventDefault();
      hideSelectionPop();
      rightHoldActive = true;
      rightDownAt = performance.now();
      activeSubChoice = null;
      const { x, y } = toDesktopPct(e.clientX, e.clientY);
      piePlugin.openAt(x, y);
      return;
    }

    // 2. Kéo thanh tiêu đề cửa sổ (có thay thế bằng nút Snap / PieWheel theo WCAG 2.5.7).
    const dragBar = e.target.closest('[data-drag-win]');
    if (dragBar && e.button === 0 && !e.target.closest('button') && desktopEl.clientWidth >= 768) {
      hideSelectionPop();
      const id = dragBar.dataset.dragWin;
      kernel.focusWindow(id);
      const win = kernel.getState().windows[id];
      const winEl = winEls.get(id);
      const start = toWindowsPct(e.clientX, e.clientY);
      const offsetX = win.snap === 'max' ? Math.min(23, Math.max(4, start.x - win.x)) : start.x - win.x;
      const offsetY = win.snap === 'max' ? Math.min(8, Math.max(2, start.y - win.y)) : start.y - win.y;
      if (winEl) winEl.classList.add('is-dragging');
      try { dragBar.setPointerCapture?.(e.pointerId); } catch {}
      dragWinState = { id, el: winEl, bar: dragBar, pointerId: e.pointerId, offsetX, offsetY };
      return;
    }

    // Ẩn nút nổi bôi đen khi bấm ra ngoài vùng nội dung cửa sổ Ghi chú / Code.
    if (!selPopEl.hidden && !e.target.closest('[data-win="notes"] .tm-win-body, [data-win="code"] .tm-win-body')) {
      hideSelectionPop();
    }

    // 3. Bấm vào cửa sổ để đưa lên trước.
    const winEl = e.target.closest('.tm-win');
    if (winEl) kernel.focusWindow(winEl.dataset.win);

    // 4. Bấm ra ngoài Island Drawer / Pet Dock để đóng gọn.
    const st = kernel.getState();
    if (st.island.expanded && !e.target.closest('.tm-island-anchor')) {
      kernel.setIslandExpanded(false);
    }
    if (petDockOpen && !e.target.closest('.tm-pet-anchor') && !e.target.closest('[data-action="toggle-pet-dock"]')) {
      petDockOpen = false;
      renderPetUi(kernel.getState());
    }
  };

  const onPointerMove = e => {
    const st = kernel.getState();
    if (st.wheel.open) {
      if (rightHoldActive || spaceHoldActive || sliceDragActive) {
        updateWheelPointer(e.clientX, e.clientY, { allowDragThrough: true });
      } else {
        updateWheelRayToClient(e.clientX, e.clientY);
      }
      return;
    }
    if (dragWinState) {
      const cur = toWindowsPct(e.clientX, e.clientY);
      kernel.moveWindow(dragWinState.id, cur.x - dragWinState.offsetX, cur.y - dragWinState.offsetY);
    }
  };

  const onPointerUp = e => {
    if (rightHoldActive && e.button === 2) {
      rightHoldActive = false;
      const elapsed = performance.now() - rightDownAt;
      if (subHoverTimer) { clearTimeout(subHoverTimer); subHoverTimer = null; }
      const st = kernel.getState();
      const chosenSub = activeSubChoice || hitTestSubChip(e.clientX, e.clientY);
      activeSubChoice = null;
      if (st.wheel.open && chosenSub) {
        piePlugin.commit(chosenSub.sliceId, chosenSub.subIdx);
      } else if (st.wheel.open && st.wheel.activeSlice >= 0) {
        piePlugin.commit(PIE_SLICES[st.wheel.activeSlice].id, 0);
      } else if (elapsed >= 200) {
        // Giữ chuột phải lâu rồi thả ở tâm → hủy; bấm chuột phải nhanh (< 200ms) → giữ mở để bấm từng cánh.
        piePlugin.close();
      }
    } else if (sliceDragActive && e.button === 0) {
      sliceDragActive = false;
      const chosenSub = activeSubChoice || hitTestSubChip(e.clientX, e.clientY);
      activeSubChoice = null;
      if (kernel.getState().wheel.open && chosenSub) {
        suppressNextWheelClick = true;
        if (suppressClickTimer) clearTimeout(suppressClickTimer);
        suppressClickTimer = setTimeout(() => { suppressClickTimer = null; suppressNextWheelClick = false; }, 120);
        piePlugin.commit(chosenSub.sliceId, chosenSub.subIdx);
      }
    }
    clearDragState();

    // Kiểm tra bôi đen văn bản khi thả chuột trong cửa sổ Ghi chú / Code.
    if (e.target && e.target.closest && e.target.closest('[data-win="notes"] .tm-win-body, [data-win="code"] .tm-win-body')) {
      if (selInspectTimer) clearTimeout(selInspectTimer);
      selInspectTimer = setTimeout(() => { selInspectTimer = null; inspectTextSelection(e); }, 0);
    }
  };

  const onPointerCancel = () => {
    rightHoldActive = false;
    spaceHoldActive = false;
    sliceDragActive = false;
    activeSubChoice = null;
    if (subHoverTimer) { clearTimeout(subHoverTimer); subHoverTimer = null; }
    clearDragState();
  };

  const onClick = e => {
    const target = e.target.closest('button, a');
    if (!target) {
      if (kernel.getState().wheel.open && e.target === wheelLayer) piePlugin.close();
      return;
    }

    // Link tải bản thật (ghi sự kiện chuyển đổi).
    if (target.dataset.trymeDl) {
      if (typeof onDownloadClick === 'function') onDownloadClick(target.dataset.trymeDl, target.getAttribute('href'));
      return;
    }

    // Đổi preset ứng dụng.
    if (target.dataset.preset) {
      petDockOpen = false;
      kernel.setPreset(target.dataset.preset);
      return;
    }

    // Nút điều khiển cửa sổ (không cần kéo chuột).
    if (target.dataset.winAct) {
      const id = target.dataset.win;
      const act = target.dataset.winAct;
      const win = kernel.getState().windows[id];
      if (act === 'snap-left') kernel.snapWindow(id, 'left');
      else if (act === 'snap-right') kernel.snapWindow(id, 'right');
      else if (act === 'maximize') kernel.snapWindow(id, win.snap === 'max' ? 'normal' : 'max');
      else if (act === 'pin') kernel.togglePinWindow(id);
      return;
    }

    if (target.dataset.focusWin) {
      kernel.focusWindow(target.dataset.focusWin);
      return;
    }

    // Biến đổi văn bản trực tiếp trong cửa sổ Ghi chú.
    if (target.dataset.textMode) {
      const modes = ['upper', 'lower', 'ascii', 'json'];
      const idx = modes.indexOf(target.dataset.textMode);
      if (idx >= 0) piePlugin.commit('textTools', idx);
      return;
    }

    // Sao chép snippet vào Virtual Clipboard → bật Mini Preview trên Dynamic Island.
    if (target.dataset.copy) {
      kernel.copyToClipboard(target.dataset.copy, { source: 'snippet' });
      const sp = target.querySelector('span');
      if (sp) {
        const prevTimer = copyTimers.get(target);
        if (prevTimer) clearTimeout(prevTimer);
        sp.textContent = t(kernel.getState().lang).controls.copied;
        const tid = setTimeout(() => {
          copyTimers.delete(target);
          sp.textContent = t(kernel.getState().lang).controls.copy;
        }, 1200);
        copyTimers.set(target, tid);
      }
      return;
    }

    if (target.dataset.copyResult) {
      kernel.copyToClipboard(target.dataset.copyResult, { source: 'math-result' });
      kernel.clearClipboardPreview();
      return;
    }

    // Bấm trực tiếp vào cánh PieWheel hoặc chip vòng phụ (chạm cảm ứng lần 1 mở vòng phụ, chạm lần 2 xác nhận).
    if (target.dataset.sliceId) {
      if (suppressNextWheelClick) return;
      const idx = Number(target.dataset.sliceIdx);
      const st = kernel.getState();
      if (lastSlicePointerType === 'touch' && !(st.wheel.activeSlice === idx && st.wheel.subOpen)) {
        piePlugin.setHover(idx, true);
      } else {
        piePlugin.commit(target.dataset.sliceId, 0);
      }
      return;
    }

    if (target.dataset.subSlice) {
      if (suppressNextWheelClick) return;
      piePlugin.commit(target.dataset.subSlice, Number(target.dataset.subIdx) || 0);
      return;
    }

    if (target.dataset.islandTab) {
      kernel.setIslandExpanded(true, target.dataset.islandTab);
      return;
    }

    // Hành động của Desktop Pet.
    if (target.dataset.petAct) {
      const act = target.dataset.petAct;
      if (act === 'pet' || act === 'feed') kernel.interactPet(act);
      else if (act === 'focus') {
        petDockOpen = false;
        kernel.startFocus(10, t(kernel.getState().lang).pet.name);
      } else if (act === 'room') {
        petDockOpen = false;
        kernel.setPetRoomOpen(true);
      }
      return;
    }

    if (target.dataset.cosmetic) {
      const res = kernel.togglePetCosmetic(target.dataset.cosmetic);
      const str = t(kernel.getState().lang);
      const name = str.pet.cosmetics[target.dataset.cosmetic] || target.dataset.cosmetic;
      if (!res.ok && res.reason === 'coins') kernel.showHudToast(str.pet.notEnoughCoins(res.need), 'warn');
      else if (res.ok) {
        const msg = res.unlockedNow ? str.pet.cosmeticUnlocked(name)
          : res.equipped ? str.pet.cosmeticEquipped(name)
          : str.pet.cosmeticUnequipped(name);
        kernel.showHudToast(msg, 'ok');
      }
      return;
    }

    if (target.dataset.decor) {
      const res = kernel.togglePetDecor(target.dataset.decor);
      const str = t(kernel.getState().lang);
      const name = str.pet.decors[target.dataset.decor] || target.dataset.decor;
      if (!res.ok && res.reason === 'coins') kernel.showHudToast(str.pet.notEnoughCoins(res.need), 'warn');
      else if (res.ok) kernel.showHudToast(res.placed ? str.pet.decorPlaced(name) : str.pet.decorRemoved(name), 'ok');
      return;
    }

    // Các nút action chung.
    const act = target.dataset.action;
    if (act === 'open-wheel') {
      if (kernel.getState().wheel.open) piePlugin.close();
      else piePlugin.openAt(50, 48);
    } else if (act === 'close-wheel') {
      piePlugin.close();
    } else if (act === 'toggle-theme') {
      kernel.toggleTheme();
    } else if (act === 'reset-sandbox') {
      petDockOpen = false;
      kernel.reset();
    } else if (act === 'toggle-mic') {
      kernel.toggleMic('island');
    } else if (act === 'toggle-island') {
      kernel.setIslandExpanded(!kernel.getState().island.expanded);
    } else if (act === 'toggle-dnd') {
      kernel.toggleDnd();
    } else if (act === 'toggle-ghost') {
      kernel.toggleGhostMode();
    } else if (act === 'island-snaplens') {
      kernel.setIslandExpanded(false);
      kernel.triggerSnapLens('ocr');
    } else if (act === 'dismiss-preview') {
      kernel.clearClipboardPreview();
    } else if (act === 'dismiss-snap') {
      kernel.dismissSnapCard();
    } else if (act === 'toggle-media') {
      kernel.toggleMediaPlay();
    } else if (act === 'start-download') {
      kernel.startSampleDownload();
    } else if (act === 'toggle-pet-dock') {
      petDockOpen = !petDockOpen;
      renderPetUi(kernel.getState());
    } else if (act === 'close-room') {
      kernel.setPetRoomOpen(false);
    } else if (act === 'send-selection-island') {
      const txt = pendingSelectionText;
      if (notesInput.selectionEnd > notesInput.selectionStart) {
        const end = notesInput.selectionEnd;
        try { notesInput.setSelectionRange(end, end); } catch {}
      }
      const sel = typeof window !== 'undefined' && window.getSelection ? window.getSelection() : null;
      if (sel && !sel.isCollapsed && root.contains(sel.anchorNode)) {
        try { sel.removeAllRanges(); } catch {}
      }
      hideSelectionPop();
      if (txt.length >= 2) {
        if (kernel.getState().island.expanded) kernel.setIslandExpanded(false);
        kernel.copyToClipboard(txt, { source: 'selection' });
      }
    } else if (act === 'dismiss-compare') {
      const st = kernel.getState();
      const doneCount = getQuestSteps(st).filter(s => s.done).length;
      compareDismissedKey = `${st.preset}|${doneCount}`;
      compareCardEl.hidden = true;
    }
  };

  // Hover cánh PieWheel bằng chuột khi mở bằng nút bấm / phím Space → hiện vòng phụ sau 160ms.
  const onMouseOver = e => {
    if (!kernel.getState().wheel.open || rightHoldActive || sliceDragActive) return;
    if (e.target.closest('.tm-wheel-sub')) {
      if (subHoverTimer) { clearTimeout(subHoverTimer); subHoverTimer = null; }
      return;
    }
    const btn = e.target.closest('.tm-slice');
    if (!btn) return;
    const idx = Number(btn.dataset.sliceIdx);
    if (kernel.getState().wheel.activeSlice === idx && kernel.getState().wheel.subOpen) return;
    if (subHoverTimer) clearTimeout(subHoverTimer);
    piePlugin.setHover(idx, false);
    subHoverTimer = setTimeout(() => {
      subHoverTimer = null;
      if (kernel.getState().wheel.open && kernel.getState().wheel.activeSlice === idx) {
        piePlugin.setHover(idx, true);
      }
    }, 160);
  };

  const onSubmit = e => {
    const form = e.target.closest('[data-action="quick-capture"]');
    if (!form) return;
    e.preventDefault();
    const input = form.querySelector('input');
    if (!input) return;
    const res = kernel.submitQuickCapture(input.value);
    if (res) {
      input.value = '';
      if (res.kind === 'timer') kernel.setIslandExpanded(false);
    }
  };

  const onNotesInput = () => {
    kernel.setNotesText(notesInput.value, 'user');
    hideSelectionPop();
  };

  const onNotesSelect = e => {
    inspectTextSelection(e);
  };

  const onSelectionChange = () => {
    const active = document.activeElement;
    const sel = typeof window !== 'undefined' && window.getSelection ? window.getSelection() : null;
    const insideRoot =
      active === notesInput ||
      (sel && sel.rangeCount > 0 && (root.contains(sel.anchorNode) || root.contains(sel.focusNode)));
    if (insideRoot || !selPopEl.hidden) {
      inspectTextSelection(null);
    }
  };

  const onSelectionKeyUp = e => {
    if (e.target && e.target.closest && e.target.closest('[data-win="notes"] .tm-win-body, [data-win="code"] .tm-win-body')) {
      inspectTextSelection(e);
    }
  };

  const onKeyDown = e => {
    const inInput = Boolean(e.target.closest('input, textarea'));
    const st = kernel.getState();

    if (e.key === 'Escape') {
      if (st.wheel.open) { piePlugin.close(); e.preventDefault(); }
      else if (!selPopEl.hidden) { hideSelectionPop(); e.preventDefault(); }
      else if (st.island.expanded) { kernel.setIslandExpanded(false); e.preventDefault(); }
      else if (st.pet.roomOpen) { kernel.setPetRoomOpen(false); e.preventDefault(); }
      else if (petDockOpen) { petDockOpen = false; renderPetUi(st); e.preventDefault(); }
      return;
    }

    if (st.wheel.open && !inInput) {
      if (/^[1-8]$/.test(e.key)) {
        e.preventDefault();
        piePlugin.commit(PIE_SLICES[Number(e.key) - 1].id, 0);
        return;
      }
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        const next = (st.wheel.activeSlice + 1 + PIE_SLICES.length) % PIE_SLICES.length;
        piePlugin.setHover(next, true);
        updateWheelRayToSlice(next);
        return;
      }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        const prev = st.wheel.activeSlice <= 0 ? PIE_SLICES.length - 1 : st.wheel.activeSlice - 1;
        piePlugin.setHover(prev, true);
        updateWheelRayToSlice(prev);
        return;
      }
      if (e.key === 'Enter' && st.wheel.activeSlice >= 0 && (e.target === wheelHubBtn || e.target === desktopEl)) {
        e.preventDefault();
        piePlugin.commit(PIE_SLICES[st.wheel.activeSlice].id, 0);
        return;
      }
    }

    if (!inInput && st.enabledApps.piewheel && ((e.altKey && e.key.toLowerCase() === 'q') || (e.code === 'Space' && !e.repeat && document.activeElement === desktopEl))) {
      e.preventDefault();
      if (e.code === 'Space') {
        spaceHoldActive = true;
        spaceDownAt = performance.now();
        activeSubChoice = null;
      }
      piePlugin.openAt(50, 48);
    }
  };

  const onKeyUp = e => {
    if (spaceHoldActive && e.code === 'Space') {
      spaceHoldActive = false;
      const elapsed = performance.now() - spaceDownAt;
      const st = kernel.getState();
      const chosenSub = activeSubChoice;
      activeSubChoice = null;
      if (st.wheel.open && chosenSub) {
        piePlugin.commit(chosenSub.sliceId, chosenSub.subIdx);
      } else if (st.wheel.open && st.wheel.activeSlice >= 0) {
        piePlugin.commit(PIE_SLICES[st.wheel.activeSlice].id, 0);
      } else if (elapsed >= 200) {
        piePlugin.close();
      }
    }
  };

  // Cập nhật phân vùng (differential render): chỉ đụng đúng nhánh DOM thay đổi, tránh vẽ lại innerHTML 60fps khi kéo cửa sổ.
  const unsubState = kernel.on('state:change', ({ eventName, payload }, st) => {
    switch (eventName) {
      case 'window:move': {
        const el = winEls.get(payload?.id);
        const w = st.windows[payload?.id];
        if (el && w) {
          el.dataset.snap = w.snap;
          el.style.setProperty('--wx', `${w.x}%`);
          el.style.setProperty('--wy', `${w.y}%`);
          el.style.setProperty('--ww', `${w.w}%`);
          el.style.setProperty('--wh', `${w.h}%`);
          updateWindowStateBadge(el, w, t(st.lang));
        }
        return;
      }
      case 'window:focus': {
        for (const [id, el] of winEls) {
          const w = st.windows[id];
          if (!w) continue;
          el.classList.toggle('is-active', st.activeWindow === id);
          el.style.setProperty('--wz', String(w.pinned ? w.z + 40 : w.z));
        }
        for (const [id, btn] of tbWinBtns) btn.classList.toggle('is-active', id === st.activeWindow);
        return;
      }
      case 'notes:edit':
        return;
      case 'piewheel:open':
      case 'piewheel:hover':
      case 'piewheel:close':
        renderWheel(st);
        return;
      case 'island:toast':
      case 'island:toast-clear':
        renderIslandToastOnly(st);
        if (eventName === 'island:toast' && st.island.toast) liveRegion.textContent = st.island.toast.message;
        return;
      case 'focus:tick': {
        renderIslandPillOnly(st);
        if (petDockOpen) {
          const span = petDockEl.querySelector('[data-pet-act="focus"] span');
          if (span) span.textContent = `${t(st.lang).controls.focusRunning} ${fmtCountdown(st.focus.remainingSec)}`;
        }
        return;
      }
      case 'download:progress': {
        const str = t(st.lang);
        const dl = st.media.download;
        dlBtnEl.disabled = dl.active;
        dlBtnEl.innerHTML = `${svgIcon('download')}<span>${esc(`${str.controls.downloading} ${dl.progress}%`)}</span>`;
        dlBarEl.hidden = false;
        dlFillEl.style.setProperty('--dl-pct', `${dl.progress}%`);
        renderIslandPillOnly(st);
        return;
      }
      case 'media:lyric': {
        const track = DEMO_TRACKS[st.media.trackIndex] || DEMO_TRACKS[0];
        const lyrics = st.lang === 'en' ? track.lyricsEn : track.lyrics;
        lyricLineEl.textContent = lyrics[st.media.lyricIndex];
        renderIslandPillOnly(st);
        if (st.island.expanded && st.island.tab === 'music') {
          const box = islandDrawerEl.querySelector('.tm-isl-lyric-box');
          if (box) box.textContent = lyrics[st.media.lyricIndex];
        }
        return;
      }
      case 'quest:step':
        renderSidebar(st);
        return;
      case 'pet:move':
        if (prefersReducedMotion()) drawPetOnce(st);
        return;
      case 'preset:change':
      case 'sandbox:reset':
        petDockOpen = false;
        hideSelectionPop();
        petWalkX = st.pet.x;
        petWalkDir = 1;
        petPatrolIdleUntil = 0;
        roomPetX = 48;
        roomPetDir = 1;
        roomPatrolIdleUntil = 0;
        lastRoomKey = '';
        compareDismissedKey = '';
        compareRenderedKey = '';
        drawerRenderedTab = '';
        renderAll();
        syncPetLoop();
        syncRoomLoop();
        return;
      default:
        renderAll();
        syncPetLoop();
        syncRoomLoop();
        if (st.island.toast) liveRegion.textContent = st.island.toast.message;
    }
  });

  desktopEl.addEventListener('contextmenu', onContextMenu);
  root.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerCancel);
  window.addEventListener('blur', onPointerCancel);
  root.addEventListener('click', onClick);
  root.addEventListener('mouseover', onMouseOver);
  root.addEventListener('submit', onSubmit);
  notesInput.addEventListener('input', onNotesInput);
  notesInput.addEventListener('select', onNotesSelect);
  document.addEventListener('selectionchange', onSelectionChange);
  root.addEventListener('keyup', onSelectionKeyUp);
  root.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  function unmount() {
    clearInterval(secInterval);
    clearInterval(lyricInterval);
    stopPetLoop();
    stopRoomLoop();
    if (io) io.disconnect();
    document.removeEventListener('visibilitychange', onVisChange);
    document.removeEventListener('selectionchange', onSelectionChange);
    if (subHoverTimer) clearTimeout(subHoverTimer);
    if (suppressClickTimer) clearTimeout(suppressClickTimer);
    if (selInspectTimer) clearTimeout(selInspectTimer);
    for (const tid of copyTimers.values()) clearTimeout(tid);
    copyTimers.clear();
    atlasImg.onload = null;
    clearDragState();
    unsubState();
    desktopEl.removeEventListener('contextmenu', onContextMenu);
    root.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    window.removeEventListener('pointercancel', onPointerCancel);
    window.removeEventListener('blur', onPointerCancel);
    root.removeEventListener('click', onClick);
    root.removeEventListener('mouseover', onMouseOver);
    root.removeEventListener('submit', onSubmit);
    notesInput.removeEventListener('input', onNotesInput);
    notesInput.removeEventListener('select', onNotesSelect);
    root.removeEventListener('keyup', onSelectionKeyUp);
    root.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    container.replaceChildren();
  }

  return { unmount };
}
