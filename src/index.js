// Điểm vào chính của TRYME SDK: cung cấp mountTryMe(), Web Component <tryme-stage>, và tự khởi động trên DevOrbit /try/.
import { createTryMeKernel } from './kernel.js';
import { pieWheelPlugin } from './plugins/piewheel.js';
import { dynamicIslandPlugin } from './plugins/dynamic-island.js';
import { desktopPetPlugin } from './plugins/desktop-pet.js';
import { attachStoryboard } from './storyboard.js';
import { mountDesktopShell } from './ui/desktop-shell.js';

export { createTryMeKernel, registerPlugin, listPlugins, validatePluginSpec } from './kernel.js';
export { pieWheelPlugin, PIE_SLICES, resolveSliceFromDelta, executePieAction } from './plugins/piewheel.js';
export { dynamicIslandPlugin } from './plugins/dynamic-island.js';
export { desktopPetPlugin } from './plugins/desktop-pet.js';
export { attachStoryboard, getQuestSteps } from './storyboard.js';

export function mountTryMe(container, options = {}) {
  const lang = options.lang || (typeof document !== 'undefined' && document.documentElement.lang === 'en' ? 'en' : 'vi');
  const preset = options.preset || 'suite';
  const hostTheme = options.theme || (typeof document !== 'undefined' && document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');

  const kernel = createTryMeKernel({ lang, preset, theme: hostTheme, syncGlobal: true });
  const piePlugin = kernel.registerPlugin(pieWheelPlugin);
  const islandPlugin = kernel.registerPlugin(dynamicIslandPlugin);
  const petPlugin = kernel.registerPlugin(desktopPetPlugin);

  const emitHost = (name, detail) => {
    if (typeof options.onTelemetry === 'function') options.onTelemetry(name, detail);
    if (typeof document !== 'undefined') {
      document.dispatchEvent(new CustomEvent('tryme:event', { detail: { name, ...detail } }));
      if (name === 'tryme-start') document.dispatchEvent(new CustomEvent('devorbit-lab', { detail: 'tryme-start' }));
      if (name === 'tryme-complete') document.dispatchEvent(new CustomEvent('devorbit-lab', { detail: 'tryme-complete' }));
    }
  };

  const storyboard = attachStoryboard(kernel, { onTelemetry: emitHost });
  const ui = mountDesktopShell(container, kernel, {
    piePlugin,
    downloads: options.downloads || {},
    atlasUrl: options.atlasUrl || '',
    onDownloadClick: (slug, href) => emitHost('tryme-download-click', { slug, href, preset: kernel.getState().preset })
  });

  // Đồng bộ tham số ?app=... trên URL hiện tại và nút đổi ngôn ngữ VI ↔ EN của host (bảo toàn history.state).
  const syncHostUrl = (nextPreset) => {
    if (!options.syncUrl || typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    if (nextPreset === 'suite') url.searchParams.delete('app');
    else url.searchParams.set('app', nextPreset);
    if (window.history?.replaceState && url.toString() !== window.location.href) {
      window.history.replaceState(window.history.state, '', url.toString());
    }
    const langLink = document.querySelector('header.site a.lang');
    if (langLink) {
      try {
        const lUrl = new URL(langLink.href);
        if (nextPreset === 'suite') lUrl.searchParams.delete('app');
        else lUrl.searchParams.set('app', nextPreset);
        langLink.href = lUrl.toString();
      } catch { /* bỏ qua URL không hợp lệ */ }
    }
  };

  syncHostUrl(kernel.getState().preset);
  const unsubPreset = kernel.on('preset:change', ({ preset: nextPreset }) => syncHostUrl(nextPreset));

  // Đồng bộ giao diện Sáng / Tối khi bấm nút đổi theme trên thanh điều hướng của trang chủ (DevOrbit).
  let themeObserver = null;
  if (typeof MutationObserver !== 'undefined' && typeof document !== 'undefined' && !options.theme) {
    themeObserver = new MutationObserver(() => {
      const next = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
      kernel.setTheme(next);
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  }

  emitHost('tryme-open', { preset: kernel.getState().preset });

  function destroy() {
    unsubPreset();
    themeObserver?.disconnect();
    storyboard.dispose();
    islandPlugin.dispose?.();
    petPlugin.dispose?.();
    kernel.dispose?.();
    ui.unmount();
  }

  return { kernel, destroy };
}

// Web Component chuẩn <tryme-stage preset="suite" lang="vi" atlas-url="..."></tryme-stage>
if (typeof customElements !== 'undefined' && !customElements.get('tryme-stage')) {
  class TryMeStageElement extends HTMLElement {
    connectedCallback() {
      if (this._instance) return;
      const preset = this.getAttribute('preset') || 'suite';
      const lang = this.getAttribute('lang') || document.documentElement.lang || 'vi';
      const atlasUrl = this.getAttribute('atlas-url') || '';
      const syncUrl = this.hasAttribute('sync-url');
      let downloads = {};
      const cfgId = this.getAttribute('config-id');
      if (cfgId) {
        try {
          const el = document.getElementById(cfgId);
          if (el) downloads = JSON.parse(el.textContent || '{}');
        } catch { /* bỏ qua JSON lỗi */ }
      }
      const queryApp = syncUrl ? new URLSearchParams(window.location.search).get('app') : null;
      this._instance = mountTryMe(this, {
        lang,
        preset: queryApp || preset,
        atlasUrl,
        downloads,
        syncUrl
      });
    }
    disconnectedCallback() {
      this._instance?.destroy();
      this._instance = null;
    }
  }
  customElements.define('tryme-stage', TryMeStageElement);
}
