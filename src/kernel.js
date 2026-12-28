// TRYME Virtual OS Kernel — lõi sự kiện + quản lý cửa sổ + dịch vụ hệ thống ảo.
// Hoàn toàn không phụ thuộc DOM (chạy & kiểm thử trực tiếp trên Node.js).
import { t } from './i18n.js';

export const VALID_PRESETS = ['suite', 'piewheel', 'dynamic-island', 'desktop-pet'];

export function normalizePreset(preset) {
  const clean = String(preset || '').trim().toLowerCase();
  return VALID_PRESETS.includes(clean) ? clean : 'suite';
}

const MINI_DICT = {
  reschedule: 'đổi lịch hẹn',
  focus: 'tập trung',
  shortcut: 'phím tắt nhanh',
  companion: 'người bạn đồng hành',
  clipboard: 'bộ nhớ tạm',
  workflow: 'quy trình làm việc',
  sandbox: 'môi trường thử an toàn'
};

export const DEMO_TRACKS = [
  {
    id: 'midnight-orbit',
    title: 'Midnight Orbit (Lo-fi)',
    artist: 'DevOrbit Radio',
    lyrics: [
      '00:08 · Gõ phím nhẹ giữa đêm mưa yên tĩnh',
      '00:16 · Một cử chỉ mở vòng chọn ngay dưới tay',
      '00:24 · Viên thuốc nhỏ giữ nhịp tập trung trôi êm',
      '00:32 · Bạn nhỏ pixel lặng lẽ bước trên thanh tác vụ'
    ],
    lyricsEn: [
      '00:08 · Soft keystrokes in a quiet midnight rain',
      '00:16 · One swift flick summons every tool in reach',
      '00:24 · Top-edge pill keeps focus flowing steady',
      '00:32 · Tiny pixel buddy patrols the taskbar below'
    ]
  }
];

export const COSMETIC_CATALOG = [
  { id: 'hat-cozy', slot: 'head', price: 0, sx: 0, sy: 192 },
  { id: 'scarf-warm', slot: 'neck', price: 4, sx: 32, sy: 192 },
  { id: 'star-charm', slot: 'charm', price: 8, sx: 64, sy: 192 }
];

export const DECOR_CATALOG = [
  { id: 'lamp', price: 0 },
  { id: 'plant', price: 4 },
  { id: 'books', price: 6 },
  { id: 'poster', price: 10 }
];

// Trình tính biểu thức số học an toàn (đệ quy xuống — tuyệt đối không dùng eval/Function).
export function safeEvaluateMath(raw) {
  const input = String(raw || '').trim();
  if (!input || input.length > 64 || !/^[\d\s+\-*/().]+$/.test(input)) return null;
  if (!/[+\-*/]/.test(input)) return null;
  let pos = 0;
  const skip = () => { while (pos < input.length && /\s/.test(input[pos])) pos++; };
  const parseExpr = () => {
    let val = parseTerm();
    if (val === null) return null;
    while (true) {
      skip();
      const ch = input[pos];
      if (ch !== '+' && ch !== '-') break;
      pos++;
      const rhs = parseTerm();
      if (rhs === null) return null;
      val = ch === '+' ? val + rhs : val - rhs;
    }
    return val;
  };
  const parseTerm = () => {
    let val = parseFactor();
    if (val === null) return null;
    while (true) {
      skip();
      const ch = input[pos];
      if (ch !== '*' && ch !== '/') break;
      pos++;
      const rhs = parseFactor();
      if (rhs === null) return null;
      if (ch === '/' && rhs === 0) return null;
      val = ch === '*' ? val * rhs : val / rhs;
    }
    return val;
  };
  const parseFactor = () => {
    skip();
    if (pos >= input.length) return null;
    if (input[pos] === '+') { pos++; return parseFactor(); }
    if (input[pos] === '-') { pos++; const v = parseFactor(); return v === null ? null : -v; }
    if (input[pos] === '(') {
      pos++;
      const v = parseExpr();
      skip();
      if (v === null || input[pos] !== ')') return null;
      pos++;
      return v;
    }
    const start = pos;
    let dots = 0;
    while (pos < input.length && (/[\d.]/.test(input[pos]))) {
      if (input[pos] === '.') dots++;
      if (dots > 1) return null;
      pos++;
    }
    if (pos === start) return null;
    const num = Number(input.slice(start, pos));
    return Number.isFinite(num) ? num : null;
  };
  const result = parseExpr();
  skip();
  if (result === null || pos !== input.length || !Number.isFinite(result)) return null;
  return Math.round(result * 10000) / 10000;
}

// Bỏ dấu tiếng Việt giữ đúng hình thái chữ hoa/thường.
export function stripVietnameseAccents(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D');
}

export function transformText(text, mode) {
  const src = String(text ?? '');
  if (mode === 'upper') return src.toUpperCase();
  if (mode === 'lower') return src.toLowerCase();
  if (mode === 'ascii') return stripVietnameseAccents(src);
  if (mode === 'json') {
    try {
      return JSON.stringify(JSON.parse(src), null, 2);
    } catch {
      return JSON.stringify({ note: src.trim(), tool: 'PieWheel', synced: true }, null, 2);
    }
  }
  return src;
}

export function detectClipboardPreview(text) {
  const clean = String(text || '').trim();
  if (!clean) return null;
  if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(clean)) {
    return { kind: 'color', raw: clean, hex: clean.toLowerCase() };
  }
  const mathVal = safeEvaluateMath(clean);
  if (mathVal !== null) {
    return { kind: 'math', raw: clean, value: String(mathVal) };
  }
  const wordKey = clean.toLowerCase();
  if (Object.hasOwn(MINI_DICT, wordKey)) {
    return { kind: 'translate', raw: clean, translated: MINI_DICT[wordKey] };
  }
  return null;
}

export function parseQuickCapture(raw) {
  const txt = String(raw || '').trim();
  if (!txt) return null;
  const timerMatch = txt.match(/^(?:\/t\s+)?(\d{1,3})\s*(s|sec|m|min)\b(?:\s+(.*))?$/i);
  if (timerMatch) {
    const amount = Number(timerMatch[1]);
    const unit = timerMatch[2].toLowerCase();
    // Trong sandbox, phút được rút gọn nhẹ cho dễ thấy đếm ngược nếu > 60s vẫn giữ chính xác số giây khi gõ s.
    const seconds = Math.max(3, Math.min(3600, unit.startsWith('m') ? amount * 60 : amount));
    return { kind: 'timer', seconds, label: (timerMatch[3] || '').trim() };
  }
  return { kind: 'note', text: txt.slice(0, 120) };
}

function defaultWindows(lang) {
  const en = lang === 'en';
  return {
    notes: {
      id: 'notes',
      x: 4, y: 12, w: 46, h: 64,
      snap: 'normal', z: 3, pinned: false, opacity: 100,
      text: en
        ? 'Explore PieWheel and Dynamic Island on Windows 11'
        : 'Khám phá PieWheel cùng Dynamic Island trên Windows 11'
    },
    code: {
      id: 'code',
      x: 52, y: 14, w: 44, h: 42,
      snap: 'normal', z: 2, pinned: false, opacity: 100
    },
    media: {
      id: 'media',
      x: 52, y: 58, w: 44, h: 28,
      snap: 'normal', z: 1, pinned: false, opacity: 100
    }
  };
}

export function createInitialState({ lang = 'vi', preset = 'suite', theme = 'dark' } = {}) {
  const normalizedLang = lang === 'en' ? 'en' : 'vi';
  const validPreset = normalizePreset(preset);
  const enabledApps = {
    piewheel: validPreset === 'suite' || validPreset === 'piewheel',
    'dynamic-island': validPreset === 'suite' || validPreset === 'dynamic-island',
    'desktop-pet': validPreset === 'suite' || validPreset === 'desktop-pet'
  };
  return {
    lang: normalizedLang,
    preset: validPreset,
    theme: theme === 'light' ? 'light' : 'dark',
    enabledApps,
    activeWindow: validPreset === 'dynamic-island' ? 'code' : 'notes',
    topZ: 3,
    windows: defaultWindows(normalizedLang),
    mic: { muted: false },
    dnd: false,
    ghostMode: false,
    clipboard: {
      history: ['#539bf5', '(12+8)*3', 'reschedule'],
      latest: '',
      preview: null
    },
    quickNotes: [],
    snapCard: null,
    media: {
      playing: false,
      trackIndex: 0,
      lyricIndex: 0,
      download: { active: false, progress: 0, done: false, file: 'PieWheel-win-x64.zip' }
    },
    focus: {
      active: false,
      remainingSec: 10,
      totalSec: 10,
      label: '',
      sessionsDone: 0
    },
    island: {
      expanded: false,
      tab: 'quick',
      toast: null
    },
    pet: {
      anim: 'idle',
      x: 68,
      dir: 1,
      coins: 6,
      unlockedCosmetics: ['hat-cozy'],
      equipped: { head: 'hat-cozy', neck: null, charm: null },
      unlockedDecor: ['lamp'],
      placedDecor: ['lamp'],
      roomOpen: false,
      diary: [],
      speech: ''
    },
    wheel: {
      open: false,
      x: 50,
      y: 50,
      activeSlice: -1,
      subOpen: false
    },
    completedSteps: []
  };
}

const PLUGIN_ID_RE = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
const PLUGIN_VERSION_RE = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/;
const PLUGIN_ACTION_RE = /^[a-zA-Z][a-zA-Z0-9_-]{0,47}$/;

function isPlainObject(val) {
  return Boolean(val) && typeof val === 'object' && !Array.isArray(val);
}

// Kiểm tra schema plugin bên thứ ba nghiêm ngặt cho TRYME SDK v0.2.
export function validatePluginSpec(spec) {
  if (!isPlainObject(spec)) {
    throw new TypeError('Invalid TRYME plugin spec: expected a plain object');
  }
const RESERVED_BUILTIN_PLUGIN_IDS = new Set(['piewheel', 'dynamic-island', 'desktop-pet']);

  const id = spec.id;
  if (typeof id !== 'string' || id.length > 48 || !PLUGIN_ID_RE.test(id)) {
    throw new TypeError('Invalid TRYME plugin id: must be lowercase letters/digits separated by single hyphens (e.g. "quick-calc")');
  }
  if (RESERVED_BUILTIN_PLUGIN_IDS.has(id)) {
    throw new TypeError(`Invalid TRYME plugin id "${id}": built-in core app IDs are reserved`);
  }
  if (!isPlainObject(spec.manifest)) {
    throw new TypeError(`Invalid TRYME plugin "${id}": manifest object with { name, version, summary } is required`);
  }
  const name = typeof spec.manifest.name === 'string' ? spec.manifest.name.trim() : '';
  const version = typeof spec.manifest.version === 'string' ? spec.manifest.version.trim() : '';
  const summary = typeof spec.manifest.summary === 'string' ? spec.manifest.summary.trim() : '';
  if (!name || name.length > 80) {
    throw new TypeError(`Invalid TRYME plugin "${id}": manifest.name must be a non-empty string (<= 80 chars)`);
  }
  if (!version || !PLUGIN_VERSION_RE.test(version)) {
    throw new TypeError(`Invalid TRYME plugin "${id}": manifest.version must follow semver (e.g. "1.0.0")`);
  }
  if (!summary || summary.length > 240) {
    throw new TypeError(`Invalid TRYME plugin "${id}": manifest.summary must be a non-empty string (<= 240 chars)`);
  }
  const manifestOut = { name, version, summary };
  if (spec.manifest.author !== undefined) {
    if (typeof spec.manifest.author !== 'string' || !spec.manifest.author.trim() || spec.manifest.author.trim().length > 80) {
      throw new TypeError(`Invalid TRYME plugin "${id}": manifest.author must be a non-empty string (<= 80 chars)`);
    }
    manifestOut.author = spec.manifest.author.trim();
  }
  if (spec.manifest.icon !== undefined) {
    if (typeof spec.manifest.icon !== 'string' || !spec.manifest.icon.trim() || spec.manifest.icon.trim().length > 32) {
      throw new TypeError(`Invalid TRYME plugin "${id}": manifest.icon must be a non-empty string (<= 32 chars)`);
    }
    manifestOut.icon = spec.manifest.icon.trim();
  }

  const hasMount = spec.mount !== undefined;
  if (hasMount && typeof spec.mount !== 'function') {
    throw new TypeError(`Invalid TRYME plugin "${id}": mount must be a function`);
  }

  const normalizedActions = {};
  const hasActions = spec.actions !== undefined;
  if (hasActions) {
    if (!isPlainObject(spec.actions)) {
      throw new TypeError(`Invalid TRYME plugin "${id}": actions must be a plain object`);
    }
    const keys = Object.keys(spec.actions);
    if (!keys.length) {
      throw new TypeError(`Invalid TRYME plugin "${id}": actions cannot be empty`);
    }
    for (const key of keys) {
      if (!PLUGIN_ACTION_RE.test(key)) {
        throw new TypeError(`Invalid TRYME plugin "${id}": invalid action name "${key}"`);
      }
      const entry = spec.actions[key];
      if (typeof entry === 'function') {
        normalizedActions[key] = Object.freeze({ run: entry, label: key, summary: '' });
      } else if (isPlainObject(entry) && typeof entry.run === 'function') {
        normalizedActions[key] = Object.freeze({
          run: entry.run,
          label: typeof entry.label === 'string' && entry.label.trim() ? entry.label.trim() : key,
          summary: typeof entry.summary === 'string' ? entry.summary.trim() : ''
        });
      } else {
        throw new TypeError(`Invalid TRYME plugin "${id}": action "${key}" must be a function or { run }`);
      }
    }
  }

  if (!hasMount && !hasActions) {
    throw new TypeError(`Invalid TRYME plugin "${id}": must provide mount(ctx) and/or actions`);
  }

  return Object.freeze({
    id,
    manifest: Object.freeze(manifestOut),
    mount: hasMount ? spec.mount : null,
    actions: Object.freeze(normalizedActions)
  });
}

// Sổ đăng ký SDK Plugin toàn cục (cho phép gọi TryMe.registerPlugin trước hoặc sau khi mountTryMe).
const globalPluginRegistry = new Map();
const liveKernelRefs = new Set();

function getLiveKernels() {
  const active = [];
  for (const ref of [...liveKernelRefs]) {
    const k = typeof ref.deref === 'function' ? ref.deref() : ref;
    if (!k) {
      liveKernelRefs.delete(ref);
    } else {
      active.push(k);
    }
  }
  return active;
}

function recordMountedKernel(entry, k, unreg) {
  entry.kernelUnregs.set(k, unreg);
  entry.mountedRefs.add(typeof WeakRef === 'function' ? new WeakRef(k) : k);
}

function detachEntryFromMountedKernels(entry) {
  for (const ref of [...entry.mountedRefs]) {
    const k = typeof ref.deref === 'function' ? ref.deref() : ref;
    entry.mountedRefs.delete(ref);
    if (!k) continue;
    const fn = entry.kernelUnregs.get(k);
    if (typeof fn === 'function') {
      entry.kernelUnregs.delete(k);
      try { fn(); } catch {}
    }
  }
}

export function registerPlugin(spec, options = {}) {
  const normalized = validatePluginSpec(spec);
  const override = Boolean(options && options.override === true);
  const prevEntry = globalPluginRegistry.get(normalized.id);
  if (prevEntry && !override) {
    throw new Error(`TRYME plugin "${normalized.id}" is already registered. Pass { override: true } to replace it.`);
  }

  const entry = { spec: normalized, kernelUnregs: new WeakMap(), mountedRefs: new Set() };
  const mountedNow = [];
  const activeKernels = getLiveKernels();

  try {
    for (const k of activeKernels) {
      const unreg = k._attachNormalizedSdkPlugin(normalized, { override });
      recordMountedKernel(entry, k, unreg);
      mountedNow.push({ k, unreg });
    }
  } catch (err) {
    for (const item of mountedNow) {
      try { item.unreg(); } catch {}
    }
    if (prevEntry) {
      for (const item of mountedNow) {
        try {
          const restored = item.k._attachNormalizedSdkPlugin(prevEntry.spec, { override: true });
          recordMountedKernel(prevEntry, item.k, restored);
        } catch {}
      }
    }
    throw err;
  }

  if (prevEntry) {
    const replaced = new Set(activeKernels);
    for (const ref of [...prevEntry.mountedRefs]) {
      const k = typeof WeakRef === 'function' && ref instanceof WeakRef ? ref.deref() : ref;
      if (!k) {
        prevEntry.mountedRefs.delete(ref);
        continue;
      }
      if (!replaced.has(k)) {
        const oldUnreg = prevEntry.kernelUnregs.get(k);
        if (typeof oldUnreg === 'function') {
          try { oldUnreg(); } catch {}
        }
        prevEntry.mountedRefs.delete(ref);
      }
    }
  }

  globalPluginRegistry.set(normalized.id, entry);

  let removed = false;
  return function unregister() {
    if (removed) return false;
    removed = true;
    if (globalPluginRegistry.get(normalized.id) !== entry) return false;
    globalPluginRegistry.delete(normalized.id);
    detachEntryFromMountedKernels(entry);
    return true;
  };
}

export function listPlugins() {
  return Array.from(globalPluginRegistry.values(), ({ spec }) => ({
    id: spec.id,
    manifest: { ...spec.manifest },
    actions: Object.keys(spec.actions),
    hasMount: Boolean(spec.mount)
  }));
}

export function createTryMeKernel(options = {}) {
  let state = createInitialState(options);
  const listeners = new Map();
  const plugins = new Map();

  function on(event, fn) {
    if (!listeners.has(event)) listeners.set(event, new Set());
    listeners.get(event).add(fn);
    return () => off(event, fn);
  }

  function off(event, fn) {
    listeners.get(event)?.delete(fn);
  }

  function emit(event, payload) {
    const set = listeners.get(event);
    if (set) {
      for (const fn of [...set]) fn(payload, state);
    }
    if (event !== '*') {
      const any = listeners.get('*');
      if (any) {
        for (const fn of [...any]) fn({ event, payload }, state);
      }
    }
  }

  function setState(updater, eventName = 'state:change', payload = null) {
    const next = typeof updater === 'function' ? updater(state) : { ...state, ...updater };
    state = next;
    emit('state:change', { eventName, payload, state });
    if (eventName && eventName !== 'state:change') emit(eventName, payload);
    return state;
  }

  function getState() {
    return state;
  }

  // ---------- Window Manager ----------
  function focusWindow(id) {
    if (!state.windows[id]) return;
    const nextZ = state.topZ + 1;
    setState(s => ({
      ...s,
      activeWindow: id,
      topZ: nextZ,
      windows: { ...s.windows, [id]: { ...s.windows[id], z: nextZ } }
    }), 'window:focus', { id });
  }

  function moveWindow(id, xPct, yPct) {
    const win = state.windows[id];
    if (!win) return;
    const def = defaultWindows(state.lang)[id];
    const w = win.snap === 'max' && def ? def.w : win.w;
    const h = win.snap === 'max' && def ? def.h : win.h;
    const maxX = Math.max(0, 100 - Math.min(w, 85));
    const maxY = Math.max(8, 100 - Math.min(h, 88));
    const x = Math.max(0, Math.min(maxX, xPct));
    const y = Math.max(8, Math.min(maxY, yPct));
    setState(s => ({
      ...s,
      windows: { ...s.windows, [id]: { ...s.windows[id], x, y, w, h, snap: 'normal' } }
    }), 'window:move', { id, x, y, w, h });
  }

  function snapWindow(id, snap) {
    const targetId = id && state.windows[id] ? id : state.activeWindow;
    const win = state.windows[targetId];
    if (!win) return;
    const presets = {
      left: { x: 1.5, y: 11, w: 47.5, h: 75, snap: 'left' },
      right: { x: 51, y: 11, w: 47.5, h: 75, snap: 'right' },
      max: { x: 1.5, y: 11, w: 97, h: 75, snap: 'max' },
      center: { x: 18, y: 14, w: 64, h: 68, snap: 'center' },
      normal: defaultWindows(state.lang)[targetId] || { x: 6, y: 14, w: 46, h: 60, snap: 'normal' }
    };
    const geom = presets[snap] || presets.normal;
    const nextZ = state.topZ + 1;
    setState(s => ({
      ...s,
      activeWindow: targetId,
      topZ: nextZ,
      windows: {
        ...s.windows,
        [targetId]: { ...s.windows[targetId], x: geom.x, y: geom.y, w: geom.w, h: geom.h, snap: geom.snap, z: nextZ }
      }
    }), 'window:snap', { id: targetId, snap: geom.snap });
  }

  function togglePinWindow(id) {
    const targetId = id && state.windows[id] ? id : state.activeWindow;
    const win = state.windows[targetId];
    if (!win) return;
    const pinned = !win.pinned;
    setState(s => ({
      ...s,
      windows: { ...s.windows, [targetId]: { ...s.windows[targetId], pinned } }
    }), 'window:pin', { id: targetId, pinned });
    return pinned;
  }

  function setWindowOpacity(id, opacity) {
    const targetId = id && state.windows[id] ? id : state.activeWindow;
    if (!state.windows[targetId]) return;
    const clamped = Math.max(45, Math.min(100, Number(opacity) || 100));
    setState(s => ({
      ...s,
      windows: { ...s.windows, [targetId]: { ...s.windows[targetId], opacity: clamped } }
    }), 'window:opacity', { id: targetId, opacity: clamped });
  }

  function setNotesText(text, source = 'user', mode = '') {
    setState(s => ({
      ...s,
      windows: { ...s.windows, notes: { ...s.windows.notes, text: String(text) } }
    }), source === 'piewheel' ? 'text:transform' : 'notes:edit', { text: String(text), source, mode });
  }

  // ---------- System Services ----------
  function toggleMic(source = 'island') {
    const muted = !state.mic.muted;
    setState(s => ({ ...s, mic: { muted } }), 'mic:toggle', { muted, source });
    return muted;
  }

  function toggleDnd() {
    const dnd = !state.dnd;
    setState(s => ({ ...s, dnd }), 'system:dnd', { dnd });
    return dnd;
  }

  function toggleGhostMode() {
    const ghostMode = !state.ghostMode;
    setState(s => ({ ...s, ghostMode }), 'system:ghost', { ghostMode });
    return ghostMode;
  }

  function copyToClipboard(text, { ignoreHistory = false, source = 'app' } = {}) {
    const clean = String(text || '').trim();
    if (!clean) return null;
    if (ignoreHistory) {
      emit('clipboard:temp', { text: clean, source });
      return null;
    }
    let preview = detectClipboardPreview(clean);
    if (!preview && source === 'selection') {
      preview = { kind: 'text', raw: clean, excerpt: clean.slice(0, 72) };
    }
    const history = [clean, ...state.clipboard.history.filter(x => x !== clean)].slice(0, 8);
    setState(s => ({
      ...s,
      clipboard: { history, latest: clean, preview }
    }), preview ? 'clipboard:preview' : 'clipboard:copy', { text: clean, preview, source });
    return preview;
  }

  function clearClipboardPreview() {
    if (!state.clipboard.preview) return;
    setState(s => ({ ...s, clipboard: { ...s.clipboard, preview: null } }), 'clipboard:preview-dismiss', {});
  }

  function showHudToast(message, kind = 'info') {
    setState(s => ({
      ...s,
      island: { ...s.island, toast: { message: String(message), kind, id: Date.now() } }
    }), 'island:toast', { message: String(message), kind });
  }

  function clearHudToast() {
    if (!state.island.toast) return;
    setState(s => ({ ...s, island: { ...s.island, toast: null } }), 'island:toast-clear', {});
  }

  function setIslandExpanded(expanded, tab) {
    setState(s => ({
      ...s,
      island: { ...s.island, expanded: !!expanded, tab: tab || s.island.tab }
    }), 'island:expand', { expanded: !!expanded, tab: tab || state.island.tab });
  }

  function submitQuickCapture(raw) {
    const parsed = parseQuickCapture(raw);
    if (!parsed) return null;
    if (parsed.kind === 'timer') {
      startFocus(parsed.seconds, parsed.label);
      return parsed;
    }
    setState(s => ({
      ...s,
      quickNotes: [parsed.text, ...s.quickNotes].slice(0, 5)
    }), 'island:note', { text: parsed.text });
    return parsed;
  }

  function triggerSnapLens(mode = 'ocr') {
    const isl = t(state.lang).island;
    const card = {
      mode,
      title: mode === 'color' ? '#539bf5 · GitHub Accent' : 'SnapLens OCR',
      body: mode === 'color' ? isl.colorBody : isl.ocrBody
    };
    setState(s => ({ ...s, snapCard: card }), 'snaplens:capture', card);
    return card;
  }

  function dismissSnapCard() {
    setState(s => ({ ...s, snapCard: null }), 'snaplens:dismiss', {});
  }

  // ---------- Media & Download Live Activity ----------
  function toggleMediaPlay() {
    const playing = !state.media.playing;
    setState(s => ({
      ...s,
      media: { ...s.media, playing }
    }), 'media:toggle', { playing });
    return playing;
  }

  function advanceLyric() {
    const track = DEMO_TRACKS[state.media.trackIndex] || DEMO_TRACKS[0];
    const next = (state.media.lyricIndex + 1) % track.lyrics.length;
    setState(s => ({ ...s, media: { ...s.media, lyricIndex: next } }), 'media:lyric', { index: next });
  }

  function startSampleDownload() {
    setState(s => ({
      ...s,
      media: { ...s.media, download: { active: true, progress: 12, done: false, file: 'PieWheel-win-x64.zip' } }
    }), 'download:start', {});
  }

  function stepSampleDownload(delta = 22) {
    if (!state.media.download.active) return false;
    const next = Math.min(100, state.media.download.progress + delta);
    const done = next >= 100;
    setState(s => ({
      ...s,
      media: { ...s.media, download: { ...s.media.download, progress: next, active: !done, done } }
    }), done ? 'download:complete' : 'download:progress', { progress: next, done });
    return done;
  }

  // ---------- Focus Timer & Desktop Pet ----------
  function startFocus(seconds = 10, label = '') {
    const total = Math.max(3, Math.min(3600, Number(seconds) || 10));
    setState(s => ({
      ...s,
      focus: { ...s.focus, active: true, remainingSec: total, totalSec: total, label },
      pet: { ...s.pet, anim: 'idle' }
    }), 'focus:start', { totalSec: total, label });
  }

  function tickFocus() {
    if (!state.focus.active) return false;
    const next = state.focus.remainingSec - 1;
    if (next > 0) {
      setState(s => ({ ...s, focus: { ...s.focus, remainingSec: next } }), 'focus:tick', { remainingSec: next });
      return false;
    }
    const reward = 10;
    const entry = { at: new Date().toISOString().slice(11, 16), sec: state.focus.totalSec, coins: reward, label: state.focus.label };
    setState(s => ({
      ...s,
      focus: { ...s.focus, active: false, remainingSec: 0, sessionsDone: s.focus.sessionsDone + 1 },
      pet: {
        ...s.pet,
        anim: 'jump',
        coins: s.pet.coins + reward,
        diary: [entry, ...s.pet.diary].slice(0, 6)
      }
    }), 'focus:complete', { reward, entry });
    return true;
  }

  function interactPet(action) {
    const reward = action === 'feed' ? 3 : 2;
    const anim = action === 'feed' ? 'eating' : 'happy';
    setState(s => ({
      ...s,
      pet: { ...s.pet, anim, coins: s.pet.coins + reward }
    }), 'pet:interact', { action, reward });
    return reward;
  }

  function togglePetCosmetic(cosmeticId) {
    const item = COSMETIC_CATALOG.find(c => c.id === cosmeticId);
    if (!item) return { ok: false, reason: 'unknown' };
    const unlocked = state.pet.unlockedCosmetics.includes(item.id);
    if (!unlocked && state.pet.coins < item.price) {
      return { ok: false, reason: 'coins', need: item.price };
    }
    const currentlyEquipped = state.pet.equipped[item.slot] === item.id;
    const nextCoins = unlocked ? state.pet.coins : state.pet.coins - item.price;
    const nextUnlocked = unlocked ? state.pet.unlockedCosmetics : [...state.pet.unlockedCosmetics, item.id];
    const nextEquipped = { ...state.pet.equipped, [item.slot]: currentlyEquipped ? null : item.id };
    setState(s => ({
      ...s,
      pet: {
        ...s.pet,
        coins: nextCoins,
        unlockedCosmetics: nextUnlocked,
        equipped: nextEquipped,
        anim: 'happy'
      }
    }), 'pet:cosmetic', { id: item.id, equipped: !currentlyEquipped, unlockedNow: !unlocked });
    return { ok: true, equipped: !currentlyEquipped, unlockedNow: !unlocked };
  }

  function togglePetDecor(decorId) {
    const item = DECOR_CATALOG.find(d => d.id === decorId);
    if (!item) return { ok: false, reason: 'unknown' };
    const unlocked = state.pet.unlockedDecor.includes(item.id);
    if (!unlocked && state.pet.coins < item.price) {
      return { ok: false, reason: 'coins', need: item.price };
    }
    const placed = state.pet.placedDecor.includes(item.id);
    const nextCoins = unlocked ? state.pet.coins : state.pet.coins - item.price;
    const nextUnlocked = unlocked ? state.pet.unlockedDecor : [...state.pet.unlockedDecor, item.id];
    const nextPlaced = placed ? state.pet.placedDecor.filter(x => x !== item.id) : [...state.pet.placedDecor, item.id];
    setState(s => ({
      ...s,
      pet: {
        ...s.pet,
        coins: nextCoins,
        unlockedDecor: nextUnlocked,
        placedDecor: nextPlaced
      }
    }), 'pet:decor', { id: item.id, placed: !placed, unlockedNow: !unlocked });
    return { ok: true, placed: !placed, unlockedNow: !unlocked };
  }

  function setPetRoomOpen(open) {
    setState(s => ({ ...s, pet: { ...s.pet, roomOpen: !!open } }), 'pet:room', { open: !!open });
  }

  function setPetPosition(x, dir, anim) {
    setState(s => ({
      ...s,
      pet: { ...s.pet, x, dir, anim: anim || s.pet.anim }
    }), 'pet:move', { x, dir });
  }

  function setPreset(preset) {
    const valid = normalizePreset(preset);
    const next = createInitialState({ lang: state.lang, preset: valid, theme: state.theme });
    state = next;
    emit('preset:change', { preset: valid });
    emit('state:change', { eventName: 'preset:change', payload: { preset: valid }, state });
  }

  function setTheme(theme) {
    if (theme !== 'light' && theme !== 'dark') return state.theme;
    if (state.theme === theme) return theme;
    setState(s => ({ ...s, theme }), 'theme:change', { theme });
    return theme;
  }

  function toggleTheme() {
    return setTheme(state.theme === 'dark' ? 'light' : 'dark');
  }

  function toggleAppEnabled(appId) {
    if (!Object.hasOwn(state.enabledApps, appId)) return;
    const enabled = !state.enabledApps[appId];
    setState(s => ({
      ...s,
      enabledApps: { ...s.enabledApps, [appId]: enabled }
    }), 'app:toggle', { appId, enabled });
  }

  function reset() {
    const next = createInitialState({ lang: state.lang, preset: state.preset, theme: state.theme });
    state = next;
    emit('sandbox:reset', { preset: state.preset });
    emit('state:change', { eventName: 'sandbox:reset', payload: null, state });
  }

  function markStepDone(stepId) {
    if (!stepId || state.completedSteps.includes(stepId)) return false;
    setState(s => ({
      ...s,
      completedSteps: [...s.completedSteps, stepId]
    }), 'quest:step', { stepId });
    return true;
  }

  // ---------- Plugin Registry (SDK v0.2 Contract + Built-in Legacy Contract) ----------
  function cleanupPluginEntry(entry) {
    if (!entry || entry.cleaned) return;
    entry.cleaned = true;
    for (const unsub of entry.scopedUnsubs || []) {
      try { unsub(); } catch {}
    }
    if (entry.scopedUnsubs) entry.scopedUnsubs.length = 0;
    if (typeof entry.cleanup === 'function') {
      try { entry.cleanup(); } catch {}
    }
  }

  function attachNormalizedSdkPlugin(normalized, regOptions = {}) {
    const override = Boolean(regOptions && regOptions.override === true);
    const existing = plugins.get(normalized.id);
    if (existing && !override) {
      throw new Error(`TRYME plugin "${normalized.id}" is already registered. Pass { override: true } to replace it.`);
    }

    const scopedUnsubs = [];
    const ctx = Object.freeze({
      pluginId: normalized.id,
      manifest: normalized.manifest,
      kernel: api,
      getState,
      on: (event, fn) => {
        const unsub = on(event, fn);
        scopedUnsubs.push(unsub);
        return unsub;
      },
      emit,
      showHudToast,
      copyToClipboard,
      setNotesText: (text, mode = '') => setNotesText(text, normalized.id, mode),
      snapWindow,
      runAction: (actionName, payload) => runPluginAction(normalized.id, actionName, payload)
    });

    let mountRet = null;
    if (normalized.mount) {
      try {
        mountRet = normalized.mount(ctx);
      } catch (err) {
        for (const unsub of scopedUnsubs) {
          try { unsub(); } catch {}
        }
        throw err;
      }
    }

    const cleanup = typeof mountRet === 'function'
      ? mountRet
      : (mountRet && typeof mountRet.dispose === 'function' ? () => mountRet.dispose() : null);

    if (existing) cleanupPluginEntry(existing);

    const entry = {
      id: normalized.id,
      builtin: false,
      manifest: normalized.manifest,
      actions: normalized.actions,
      hasMount: Boolean(normalized.mount),
      instance: mountRet || {},
      ctx,
      scopedUnsubs,
      cleanup,
      cleaned: false
    };
    plugins.set(normalized.id, entry);
    emit('plugin:register', { id: normalized.id, manifest: normalized.manifest, actions: Object.keys(normalized.actions) });

    let removed = false;
    return function unregister() {
      if (removed) return false;
      removed = true;
      if (plugins.get(normalized.id) !== entry) return false;
      plugins.delete(normalized.id);
      cleanupPluginEntry(entry);
      emit('plugin:unregister', { id: normalized.id });
      return true;
    };
  }

  function attachSdkPlugin(spec, regOptions = {}) {
    return attachNormalizedSdkPlugin(validatePluginSpec(spec), regOptions);
  }

  function registerKernelPlugin(plugin, regOptions = {}) {
    if (isPlainObject(plugin) && typeof plugin.init === 'function') {
      if (typeof plugin.id !== 'string' || !plugin.id.trim()) {
        throw new TypeError('Invalid TRYME plugin contract: requires { id, init(kernel) }');
      }
      const existing = plugins.get(plugin.id);
      if (existing && !regOptions?.override) return existing.instance;
      if (existing) cleanupPluginEntry(existing);
      const instance = plugin.init(api) || {};
      const manifest = isPlainObject(plugin.manifest) ? Object.freeze({ ...plugin.manifest }) : null;
      plugins.set(plugin.id, {
        id: plugin.id,
        builtin: true,
        manifest,
        actions: Object.freeze({}),
        hasMount: true,
        instance,
        ctx: null,
        scopedUnsubs: [],
        cleanup: typeof instance.dispose === 'function' ? () => instance.dispose() : null,
        cleaned: false
      });
      return instance;
    }
    return attachSdkPlugin(plugin, regOptions);
  }

  function listKernelPlugins() {
    return Array.from(plugins.values(), p => ({
      id: p.id,
      manifest: p.manifest ? { ...p.manifest } : null,
      actions: Object.keys(p.actions || {}),
      hasMount: Boolean(p.hasMount),
      builtin: Boolean(p.builtin)
    }));
  }

  function runPluginAction(pluginId, actionName, payload) {
    const entry = plugins.get(pluginId);
    if (!entry) {
      throw new Error(`TRYME plugin "${pluginId}" is not registered`);
    }
    const action = entry.actions && entry.actions[actionName];
    if (!action || typeof action.run !== 'function') {
      throw new Error(`TRYME plugin "${pluginId}" does not define action "${actionName}"`);
    }
    const result = action.run(entry.ctx, payload);
    emit('plugin:action', { pluginId, action: actionName, payload });
    return result;
  }

  let kernelRef = null;
  function dispose() {
    if (kernelRef) {
      liveKernelRefs.delete(kernelRef);
      kernelRef = null;
    }
    for (const [id, entry] of [...plugins.entries()]) {
      plugins.delete(id);
      cleanupPluginEntry(entry);
    }
  }

  const api = {
    on, off, emit, getState, setState,
    focusWindow, moveWindow, snapWindow, togglePinWindow, setWindowOpacity, setNotesText,
    toggleMic, toggleDnd, toggleGhostMode,
    copyToClipboard, clearClipboardPreview,
    showHudToast, clearHudToast, setIslandExpanded, submitQuickCapture,
    triggerSnapLens, dismissSnapCard,
    toggleMediaPlay, advanceLyric, startSampleDownload, stepSampleDownload,
    startFocus, tickFocus,
    interactPet, togglePetCosmetic, togglePetDecor, setPetRoomOpen, setPetPosition,
    setPreset, setTheme, toggleTheme, toggleAppEnabled, reset, markStepDone,
    registerPlugin: registerKernelPlugin,
    listPlugins: listKernelPlugins,
    runPluginAction,
    dispose,
    _attachNormalizedSdkPlugin: attachNormalizedSdkPlugin
  };

  if (options.includeGlobalPlugins !== false) {
    for (const entry of globalPluginRegistry.values()) {
      const unreg = attachNormalizedSdkPlugin(entry.spec, { override: true });
      recordMountedKernel(entry, api, unreg);
    }
    if (options.syncGlobal === true) {
      kernelRef = typeof WeakRef === 'function' ? new WeakRef(api) : api;
      liveKernelRefs.add(kernelRef);
    }
  }

  return api;
}
