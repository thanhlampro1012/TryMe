// Plugin Dynamic Island Windows — nhận sự kiện liên ứng dụng (mô phỏng WM_COPYDATA) và quản lý HUD.
import { t } from '../i18n.js';

export const dynamicIslandPlugin = {
  id: 'dynamic-island',
  manifest: {
    name: 'Dynamic Island Windows',
    version: '0.2.0',
    summary: 'Top-edge HUD pill with 1-tap Mic Mute, Clipboard Mini Preview, and Live Activity.'
  },
  init(kernel) {
    let toastTimer = null;

    function armToastTimer(durationMs = 3400) {
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        toastTimer = null;
        kernel.clearHudToast();
      }, durationMs);
    }

    function pushHud(message, kind = 'info', durationMs = 3400) {
      kernel.showHudToast(message, kind);
      armToastTimer(durationMs);
    }

    const unsubs = [
      // Mọi toast (kể cả từ Mini Room hay plugin ngoài) đều tự tắt an toàn, không bao giờ kẹt vĩnh viễn.
      kernel.on('island:toast', () => armToastTimer(3400)),
      kernel.on('preset:change', () => { if (toastTimer) { clearTimeout(toastTimer); toastTimer = null; } }),
      kernel.on('sandbox:reset', () => { if (toastTimer) { clearTimeout(toastTimer); toastTimer = null; } }),
      kernel.on('mic:toggle', ({ muted }, s) => {
        const str = t(s.lang).island;
        pushHud(muted ? str.micMutedToast : str.micLiveToast, muted ? 'warn' : 'ok');
      }),
      kernel.on('system:dnd', ({ dnd }, s) => {
        pushHud(t(s.lang).island.dndToast(dnd), 'info');
      }),
      kernel.on('system:ghost', ({ ghostMode }, s) => {
        pushHud(t(s.lang).island.ghostToast(ghostMode), 'info');
      }),
      kernel.on('window:snap', ({ snap }, s) => {
        pushHud(t(s.lang).island.snapToast(snap), 'info');
      }),
      kernel.on('window:pin', ({ pinned }, s) => {
        pushHud(t(s.lang).island.pinToast(pinned), 'info');
      }),
      kernel.on('window:opacity', ({ opacity }, s) => {
        pushHud(t(s.lang).island.opacityToast(opacity), 'info');
      }),
      kernel.on('text:transform', ({ mode }, s) => {
        pushHud(t(s.lang).island.textToast(mode || 'Text'), 'ok');
      }),
      kernel.on('snaplens:capture', (_p, s) => {
        pushHud(t(s.lang).island.ocrToast, 'ok');
      }),
      kernel.on('island:note', ({ text }, s) => {
        pushHud(t(s.lang).island.noteSaved(text), 'ok');
      }),
      kernel.on('focus:start', ({ totalSec, label }, s) => {
        pushHud(t(s.lang).island.timerStarted(totalSec, label), 'info');
      }),
      kernel.on('focus:complete', ({ reward }, s) => {
        pushHud(t(s.lang).island.focusDone(reward), 'ok', 4200);
      }),
      kernel.on('pet:interact', ({ action }, s) => {
        const msg = action === 'feed' ? t(s.lang).pet.fed : t(s.lang).pet.petted;
        pushHud(t(s.lang).island.petToast(msg), 'ok');
      }),
      kernel.on('clipboard:preview', ({ text, source }, s) => {
        if (source === 'selection' && text) {
          pushHud(t(s.lang).island.selectionToast(text), 'ok');
        }
      })
    ];

    function dispose() {
      if (toastTimer) clearTimeout(toastTimer);
      for (const fn of unsubs) fn();
    }

    return { pushHud, dispose };
  }
};
