// Plugin PieWheel: 8 cánh mặc định trên Windows + vòng phụ.
import { t } from '../i18n.js';
import { transformText } from '../kernel.js';

// Thứ tự theo chiều kim đồng hồ bắt đầu từ 12h (-90 độ).
export const PIE_SLICES = [
  { id: 'pin',       angleDeg: -90, icon: 'pin',       accent: 'blue' },
  { id: 'snaplens',  angleDeg: -45, icon: 'lens',      accent: 'teal' },
  { id: 'snapRight', angleDeg:   0, icon: 'snapRight', accent: 'blue' },
  { id: 'context',   angleDeg:  45, icon: 'spark',     accent: 'violet' },
  { id: 'notes',     angleDeg:  90, icon: 'note',      accent: 'blue' },
  { id: 'history',   angleDeg: 135, icon: 'history',   accent: 'amber' },
  { id: 'snapLeft',  angleDeg: 180, icon: 'snapLeft',  accent: 'blue' },
  { id: 'textTools', angleDeg: 225, icon: 'text',      accent: 'emerald' }
];

// Chuyển độ lệch chuột (dx, dy) từ tâm vòng tròn thành chỉ số cánh 0..7 (hoặc -1 nếu ở vùng hủy tâm).
export function resolveSliceFromDelta(dx, dy, deadzone = 26) {
  const dist = Math.hypot(dx, dy);
  if (dist < deadzone) return -1;
  let deg = (Math.atan2(dy, dx) * 180) / Math.PI; // -180..180, 0 là 3h, -90 là 12h
  // Đưa 12h (-90°) về 0°, chia đều 8 lát mỗi lát 45° (±22.5°).
  let shifted = (deg + 90 + 360 + 22.5) % 360;
  return Math.floor(shifted / 45) % 8;
}

export function executePieAction(kernel, sliceId, subIndex = 0) {
  const state = kernel.getState();
  const str = t(state.lang);
  const active = state.activeWindow;
  const openNotes = () => {
    kernel.focusWindow('notes');
    kernel.showHudToast(str.hud.notesReady, 'info');
  };

  switch (sliceId) {
    case 'pin': {
      if (subIndex === 1) kernel.setWindowOpacity(active, 80);
      else if (subIndex === 2) kernel.setWindowOpacity(active, 55);
      else if (subIndex === 3) kernel.setWindowOpacity(active, 100);
      else kernel.togglePinWindow(active);
      break;
    }
    case 'snaplens': {
      const mode = subIndex === 2 ? 'color' : 'ocr';
      kernel.triggerSnapLens(mode);
      if (mode === 'color') kernel.copyToClipboard('#539bf5', { source: 'snaplens' });
      break;
    }
    case 'snapRight': {
      if (subIndex === 1) kernel.snapWindow(active, 'max');
      else if (subIndex === 2) kernel.snapWindow(active, 'center');
      else kernel.snapWindow(active, 'right');
      break;
    }
    case 'snapLeft': {
      if (subIndex === 1) kernel.snapWindow(active, 'normal');
      else if (subIndex === 2) kernel.snapWindow(active, 'center');
      else kernel.snapWindow(active, 'left');
      break;
    }
    case 'context': {
      if (subIndex === 0) {
        kernel.toggleMic('piewheel');
      } else if (subIndex === 1) {
        openNotes();
      } else {
        const sample = active === 'code' ? '#539bf5' : '(12+8)*3';
        kernel.copyToClipboard(sample, { source: 'piewheel' });
      }
      break;
    }
    case 'notes': {
      if (subIndex === 1) {
        kernel.toggleMic('piewheel');
      } else if (subIndex === 2) {
        kernel.startFocus(10, state.lang === 'en' ? 'Quick Sprint' : 'Tập trung nhanh');
      } else {
        openNotes();
      }
      break;
    }
    case 'history': {
      if (subIndex === 1) kernel.triggerSnapLens('ocr');
      else kernel.showHudToast(str.hud.clipHistory(state.clipboard.history), 'info');
      break;
    }
    case 'textTools': {
      const modes = ['upper', 'lower', 'ascii', 'json'];
      const mode = modes[subIndex] || 'upper';
      const labels = str.slices.textTools.sub;
      const curText = state.windows.notes.text;
      const nextText = transformText(curText, mode);
      // Text Tools chỉ mượn clipboard tạm, không ghi vào lịch sử.
      kernel.copyToClipboard(nextText, { ignoreHistory: true, source: 'piewheel-text' });
      kernel.focusWindow('notes');
      kernel.setNotesText(nextText, 'piewheel', labels[subIndex] || mode);
      break;
    }
    default:
      return false;
  }
  kernel.emit('piewheel:execute', { sliceId, subIndex });
  return true;
}

export const pieWheelPlugin = {
  id: 'piewheel',
  manifest: {
    name: 'PieWheel',
    version: '0.2.0',
    summary: '8-slice radial menu with SVG sector wedges, vector ray, and drag-through sub-ring.'
  },
  init(kernel) {
    function openAt(xPct = 50, yPct = 48) {
      const x = Math.max(18, Math.min(82, xPct));
      const y = Math.max(24, Math.min(72, yPct));
      kernel.setState(s => ({
        ...s,
        wheel: { open: true, x, y, activeSlice: -1, subOpen: false }
      }), 'piewheel:open', { x, y });
    }

    function close() {
      if (!kernel.getState().wheel.open) return;
      kernel.setState(s => ({
        ...s,
        wheel: { ...s.wheel, open: false, activeSlice: -1, subOpen: false }
      }), 'piewheel:close', {});
    }

    function setHover(index, subOpen = false) {
      const w = kernel.getState().wheel;
      if (w.activeSlice === index && w.subOpen === subOpen) return;
      kernel.setState(s => ({
        ...s,
        wheel: { ...s.wheel, activeSlice: index, subOpen: index >= 0 ? subOpen : false }
      }), 'piewheel:hover', { index, subOpen });
    }

    function commit(sliceId, subIndex = 0) {
      close();
      return executePieAction(kernel, sliceId, subIndex);
    }

    return { openAt, close, setHover, commit, slices: PIE_SLICES };
  }
};
