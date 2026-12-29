// Plugin HUD — hiện thông báo ngắn ở cạnh trên khi PieWheel hoặc Desktop Pet vừa làm xong một việc.
import { t } from '../i18n.js';

export const hudPlugin = {
  id: 'hud',
  manifest: {
    name: 'HUD',
    version: '0.2.0',
    summary: 'Short top-edge toasts for PieWheel and Desktop Pet actions.'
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
      kernel.on('hud:toast', () => armToastTimer(3400)),
      kernel.on('preset:change', () => { if (toastTimer) { clearTimeout(toastTimer); toastTimer = null; } }),
      kernel.on('sandbox:reset', () => { if (toastTimer) { clearTimeout(toastTimer); toastTimer = null; } }),
      kernel.on('mic:toggle', ({ muted }, s) => {
        const str = t(s.lang).hud;
        pushHud(muted ? str.micMutedToast : str.micLiveToast, muted ? 'warn' : 'ok');
      }),
      kernel.on('window:snap', ({ snap }, s) => {
        pushHud(t(s.lang).hud.snapToast(snap), 'info');
      }),
      kernel.on('window:pin', ({ pinned }, s) => {
        pushHud(t(s.lang).hud.pinToast(pinned), 'info');
      }),
      kernel.on('window:opacity', ({ opacity }, s) => {
        pushHud(t(s.lang).hud.opacityToast(opacity), 'info');
      }),
      kernel.on('text:transform', ({ mode }, s) => {
        pushHud(t(s.lang).hud.textToast(mode || 'Text'), 'ok');
      }),
      kernel.on('snaplens:capture', (_p, s) => {
        pushHud(t(s.lang).hud.ocrToast, 'ok');
      }),
      kernel.on('focus:start', ({ totalSec, label }, s) => {
        pushHud(t(s.lang).hud.timerStarted(totalSec, label), 'info');
      }),
      kernel.on('focus:complete', ({ reward }, s) => {
        pushHud(t(s.lang).hud.focusDone(reward), 'ok', 4200);
      }),
      kernel.on('pet:interact', ({ action }, s) => {
        const msg = action === 'feed' ? t(s.lang).pet.fed : t(s.lang).pet.petted;
        pushHud(t(s.lang).hud.petToast(msg), 'ok');
      }),
      kernel.on('clipboard:copy', ({ text }, s) => {
        pushHud(t(s.lang).hud.copied(text), 'ok');
      })
    ];

    function dispose() {
      if (toastTimer) clearTimeout(toastTimer);
      for (const fn of unsubs) fn();
    }

    return { pushHud, dispose };
  }
};
