import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createTryMeKernel,
  registerPlugin,
  listPlugins,
  validatePluginSpec,
  safeEvaluateMath,
  stripVietnameseAccents,
  transformText,
  detectClipboardPreview,
  parseQuickCapture
} from '../src/kernel.js';
import {
  registerPlugin as indexRegisterPlugin,
  listPlugins as indexListPlugins
} from '../src/index.js';
import { pieWheelPlugin, resolveSliceFromDelta, executePieAction } from '../src/plugins/piewheel.js';
import { dynamicIslandPlugin } from '../src/plugins/dynamic-island.js';
import { desktopPetPlugin, PET_ANIMATIONS } from '../src/plugins/desktop-pet.js';
import { attachStoryboard, getQuestSteps } from '../src/storyboard.js';

test('safeEvaluateMath tính toán đúng và từ chối chuỗi không hợp lệ (không eval)', () => {
  assert.equal(safeEvaluateMath('(12+8)*3'), 60);
  assert.equal(safeEvaluateMath('100 / 4 - 5'), 20);
  assert.equal(safeEvaluateMath('-5 + 12.5'), 7.5);
  assert.equal(safeEvaluateMath('10 / 0'), null);
  assert.equal(safeEvaluateMath('process.exit(1)'), null);
  assert.equal(safeEvaluateMath('42'), null); // số đơn lẻ không phải phép tính
});

test('stripVietnameseAccents và transformText giữ cấu trúc chuẩn', () => {
  assert.equal(stripVietnameseAccents('Đổi chữ Tiếng Việt'), 'Doi chu Tieng Viet');
  assert.equal(transformText('Xin chào', 'upper'), 'XIN CHÀO');
  assert.equal(transformText('XIN CHÀO', 'lower'), 'xin chào');
  assert.equal(transformText('Đà Lạt', 'ascii'), 'Da Lat');
  const formatted = JSON.parse(transformText('ghi chú nhanh', 'json'));
  assert.equal(formatted.tool, 'PieWheel');
});

test('detectClipboardPreview nhận diện đủ HEX màu, biểu thức toán và từ tiếng Anh', () => {
  assert.deepEqual(detectClipboardPreview('#539BF5'), { kind: 'color', raw: '#539BF5', hex: '#539bf5' });
  assert.deepEqual(detectClipboardPreview('(12+8)*3'), { kind: 'math', raw: '(12+8)*3', value: '60' });
  assert.deepEqual(detectClipboardPreview('reschedule'), { kind: 'translate', raw: 'reschedule', translated: 'đổi lịch hẹn' });
  assert.equal(detectClipboardPreview('hello world'), null);
});

test('parseQuickCapture phân biệt hẹn giờ và ghi chú thường', () => {
  assert.deepEqual(parseQuickCapture('10s Họp nhóm'), { kind: 'timer', seconds: 10, label: 'Họp nhóm' });
  assert.deepEqual(parseQuickCapture('/t 2m Nghỉ mắt'), { kind: 'timer', seconds: 120, label: 'Nghỉ mắt' });
  assert.deepEqual(parseQuickCapture('Mua cà phê'), { kind: 'note', text: 'Mua cà phê' });
});

test('PieWheel resolveSliceFromDelta trả về đúng 8 cánh và vùng hủy ở tâm', () => {
  assert.equal(resolveSliceFromDelta(0, 0), -1);
  assert.equal(resolveSliceFromDelta(10, 10), -1);
  assert.equal(resolveSliceFromDelta(0, -80), 0);  // 12h: pin
  assert.equal(resolveSliceFromDelta(80, 0), 2);   // 3h: snapRight
  assert.equal(resolveSliceFromDelta(0, 80), 4);   // 6h: island
  assert.equal(resolveSliceFromDelta(-80, 0), 6);  // 9h: snapLeft
});

test('Tương tác chéo 3 ứng dụng: PieWheel → Dynamic Island → Desktop Pet và hoàn thành Storyboard Suite', () => {
  const events = [];
  const kernel = createTryMeKernel({ lang: 'vi', preset: 'suite' });
  const pie = kernel.registerPlugin(pieWheelPlugin);
  const island = kernel.registerPlugin(dynamicIslandPlugin);
  const pet = kernel.registerPlugin(desktopPetPlugin);
  const story = attachStoryboard(kernel, { onTelemetry: (name, detail) => events.push({ name, detail }) });

  try {
    // Bước 1: Mở PieWheel và snap cửa sổ sang trái
    pie.openAt(50, 50);
    assert.equal(kernel.getState().wheel.open, true);
    pie.commit('snapLeft', 0);
    assert.equal(kernel.getState().wheel.open, false);
    assert.equal(kernel.getState().windows.notes.snap, 'left');
    assert.match(kernel.getState().island.toast?.message || '', /nửa trái/i);

    // Bước 2: PieWheel gọi chip Tắt Mic → đồng bộ trạng thái sang Dynamic Island
    executePieAction(kernel, 'context', 0);
    assert.equal(kernel.getState().mic.muted, true);
    assert.match(kernel.getState().island.toast?.message || '', /Microphone/i);

    // Text Tools bỏ qua lịch sử clipboard (đúng giao thức PieWheel <-> Island)
    const prevHistoryLen = kernel.getState().clipboard.history.length;
    executePieAction(kernel, 'textTools', 0);
    assert.equal(kernel.getState().clipboard.history.length, prevHistoryLen);
    assert.equal(kernel.getState().windows.notes.text, kernel.getState().windows.notes.text.toUpperCase());

    // Bước 3: Sao chép mã màu kích hoạt Clipboard Mini Preview
    const preview = kernel.copyToClipboard('#539bf5');
    assert.equal(preview?.kind, 'color');
    assert.equal(kernel.getState().clipboard.preview?.hex, '#539bf5');

    // Bước 4: Tương tác Desktop Pet và hoàn thành phiên tập trung 10s
    const startCoins = kernel.getState().pet.coins;
    kernel.interactPet('pet');
    assert.equal(kernel.getState().pet.coins, startCoins + 2);

    kernel.startFocus(3, 'Ôn bài');
    assert.equal(kernel.getState().focus.active, true);
    assert.equal(kernel.tickFocus(), false);
    assert.equal(kernel.tickFocus(), false);
    assert.equal(kernel.tickFocus(), true);
    assert.equal(kernel.getState().focus.active, false);
    assert.equal(kernel.getState().pet.coins, startCoins + 12);
    assert.equal(kernel.getState().pet.diary.length, 1);

    // Kiểm tra mua & trang bị phụ kiện bằng xu
    const unlockRes = kernel.togglePetCosmetic('scarf-warm');
    assert.equal(unlockRes.ok, true);
    assert.equal(unlockRes.unlockedNow, true);
    assert.equal(kernel.getState().pet.equipped.neck, 'scarf-warm');

    // Xác minh Storyboard Suite hoàn thành đủ 4/4 bước & phát sự kiện tryme-complete
    const steps = getQuestSteps(kernel.getState());
    assert.equal(steps.every(s => s.done), true);
    assert.ok(events.some(e => e.name === 'tryme-start'));
    assert.ok(events.some(e => e.name === 'tryme-complete'));

    // Chuyển preset phải reset trạng thái started của storyboard để preset mới phát tryme-start lại
    const startsBefore = events.filter(e => e.name === 'tryme-start').length;
    kernel.setPreset('piewheel');
    pie.openAt(50, 50);
    const startsAfter = events.filter(e => e.name === 'tryme-start').length;
    assert.equal(startsAfter, startsBefore + 1);
  } finally {
    story.dispose();
    island.dispose();
    pet.dispose();
  }
});

test('Preset không hợp lệ tự fallback về suite, setTheme an toàn, kéo từ max thu gọn lại và sprite jump khớp manifest', () => {
  const kernel = createTryMeKernel({ lang: 'en', preset: 'does-not-exist' });
  assert.equal(kernel.getState().preset, 'suite');
  kernel.setPreset('bogus-preset');
  assert.equal(kernel.getState().preset, 'suite');

  kernel.setTheme('light');
  assert.equal(kernel.getState().theme, 'light');
  kernel.setTheme('neon');
  assert.equal(kernel.getState().theme, 'light');

  // Kéo cửa sổ từ trạng thái phóng to (max) phải khôi phục kích thước mặc định & giới hạn tọa độ trong màn hình
  kernel.snapWindow('notes', 'max');
  assert.equal(kernel.getState().windows.notes.w, 97);
  kernel.moveWindow('notes', 20, 15);
  const moved = kernel.getState().windows.notes;
  assert.equal(moved.snap, 'normal');
  assert.ok(moved.w < 96 && moved.h < 90, `Expected restored size, got ${moved.w}x${moved.h}`);

  // SnapLens EN trả đúng ngôn ngữ tiếng Anh
  kernel.triggerSnapLens('ocr');
  assert.match(kernel.getState().snapCard?.body || '', /Zero install/i);

  // Tọa độ sprite nhảy khớp assets/pet-manifest.json
  assert.deepEqual(PET_ANIMATIONS.jump.frames[0].slice(0, 2), [64, 224]);
  assert.deepEqual(PET_ANIMATIONS.jump.frames[3].slice(0, 2), [128, 192]);
});

test('SDK registerPlugin: đăng ký hợp lệ, từ chối schema lỗi, chặn ghi đè không tường minh và chạy action bên thứ ba', () => {
  // Export đồng nhất giữa kernel.js và index.js
  assert.equal(indexRegisterPlugin, registerPlugin);
  assert.equal(indexListPlugins, listPlugins);

  // 1. Từ chối các schema không hợp lệ
  const invalidSpecs = [
    null,
    [],
    { id: 'BadCase', manifest: { name: 'A', version: '1.0.0', summary: 'x' }, actions: { go: () => 1 } },
    { id: 'bad_underscore', manifest: { name: 'A', version: '1.0.0', summary: 'x' }, actions: { go: () => 1 } },
    { id: '-leading', manifest: { name: 'A', version: '1.0.0', summary: 'x' }, actions: { go: () => 1 } },
    { id: 'double--dash', manifest: { name: 'A', version: '1.0.0', summary: 'x' }, actions: { go: () => 1 } },
    { id: 'missing-manifest', actions: { go: () => 1 } },
    { id: 'bad-ver', manifest: { name: 'A', version: 'v1', summary: 'x' }, actions: { go: () => 1 } },
    { id: 'empty-summary', manifest: { name: 'A', version: '1.0.0', summary: '   ' }, actions: { go: () => 1 } },
    { id: 'no-cap', manifest: { name: 'A', version: '1.0.0', summary: 'Thiếu mount và actions' } },
    { id: 'empty-actions', manifest: { name: 'A', version: '1.0.0', summary: 'Actions rỗng' }, actions: {} },
    { id: 'bad-action-fn', manifest: { name: 'A', version: '1.0.0', summary: 'Action không phải hàm' }, actions: { run: 123 } },
    { id: 'bad-mount', manifest: { name: 'A', version: '1.0.0', summary: 'Mount sai kiểu' }, mount: 'nope' }
  ];
  for (const bad of invalidSpecs) {
    assert.throws(() => validatePluginSpec(bad), TypeError);
    assert.throws(() => registerPlugin(bad), TypeError);
  }

  // 2. Đăng ký plugin hợp lệ ở mức SDK toàn cục + tự gắn vào kernel mới & kernel đang chạy
  let mountCount = 0;
  let unmountCount = 0;
  const seenEvents = [];
  const liveKernel = createTryMeKernel({ lang: 'vi', preset: 'suite', syncGlobal: true });
  liveKernel.registerPlugin(pieWheelPlugin);
  const unreg = registerPlugin({
    id: 'quick-word-count',
    manifest: {
      name: 'Quick Word Count',
      version: '1.0.0',
      summary: 'Đếm số từ trong Ghi chú và đẩy toast lên Dynamic Island'
    },
    mount(ctx) {
      mountCount++;
      ctx.on('notes:edit', ({ text }) => seenEvents.push(text));
      return () => { unmountCount++; };
    },
    actions: {
      countWords(ctx, payload) {
        const text = payload?.text ?? ctx.getState().windows.notes.text;
        const words = String(text || '').trim().split(/\s+/).filter(Boolean).length;
        ctx.showHudToast(`Đếm từ: ${words}`, 'ok');
        return words;
      }
    }
  });

  try {
    assert.equal(mountCount, 1);
    assert.ok(listPlugins().some(p => p.id === 'quick-word-count' && p.manifest.version === '1.0.0'));
    assert.ok(liveKernel.listPlugins().some(p => p.id === 'quick-word-count' && p.actions.includes('countWords')));

    // Chạy action của plugin bên thứ ba trên kernel
    const count = liveKernel.runPluginAction('quick-word-count', 'countWords', { text: 'Một hai ba bốn' });
    assert.equal(count, 4);
    assert.match(liveKernel.getState().island.toast?.message || '', /Đếm từ: 4/);

    // Scoped ctx.on nhận sự kiện khi còn đăng ký
    liveKernel.setNotesText('Thử nghiệm plugin');
    assert.deepEqual(seenEvents, ['Thử nghiệm plugin']);

    // Chặn ghi đè không tường minh (cả toàn cục lẫn trên kernel)
    assert.throws(() => registerPlugin({
      id: 'quick-word-count',
      manifest: { name: 'Dup', version: '1.0.1', summary: 'Không cho ghi đè ngầm' },
      actions: { ping: () => 'dup' }
    }), /already registered/i);

    assert.throws(() => liveKernel.registerPlugin({
      id: 'quick-word-count',
      manifest: { name: 'Dup Kernel', version: '1.0.1', summary: 'Chặn đè plugin trên kernel' },
      actions: { hijack: () => false }
    }), /already registered/i);

    assert.throws(() => liveKernel.registerPlugin({
      id: 'piewheel',
      manifest: { name: 'Fake Pie', version: '1.0.0', summary: 'Chặn đè plugin mặc định' },
      actions: { hijack: () => false }
    }), /reserved/i);

    // Ghi đè tường minh với { override: true } phải dọn bản cũ & bỏ qua unregister cũ
    const unregV2 = registerPlugin({
      id: 'quick-word-count',
      manifest: { name: 'Quick Word Count v2', version: '2.0.0', summary: 'Bản nâng cấp tường minh' },
      actions: {
        countWords: (_ctx, payload) => String(payload?.text || '').length
      }
    }, { override: true });

    try {
      assert.equal(unmountCount, 1);
      assert.equal(liveKernel.runPluginAction('quick-word-count', 'countWords', { text: 'TRYME' }), 5);
      // Gọi unregister của bản v1 KHÔNG được phép xóa bản v2
      assert.equal(unreg(), false);
      assert.ok(listPlugins().some(p => p.id === 'quick-word-count' && p.manifest.version === '2.0.0'));
    } finally {
      assert.equal(unregV2(), true);
      assert.equal(unregV2(), false); // idempotent
    }

    assert.equal(listPlugins().some(p => p.id === 'quick-word-count'), false);
    assert.equal(liveKernel.listPlugins().some(p => p.id === 'quick-word-count'), false);
    assert.throws(() => liveKernel.runPluginAction('quick-word-count', 'countWords'), /not registered/i);

    // Chặn plugin bên thứ ba cướp ID built-in (piewheel / dynamic-island / desktop-pet)
    assert.throws(() => registerPlugin({
      id: 'piewheel',
      manifest: { name: 'Fake Pie', version: '1.0.0', summary: 'Không được phép ghi đè core' },
      actions: { noop: () => true }
    }), /reserved/i);

    // Sau khi gỡ bỏ, listener scoped phải đã tự hủy
    liveKernel.setNotesText('Sau khi gỡ plugin');
    assert.deepEqual(seenEvents, ['Thử nghiệm plugin']);
  } finally {
    unreg();
    liveKernel.dispose();
  }
});

test('Selection-to-Island: bôi đen văn bản đẩy vào Clipboard Preview + toast xác nhận mà không phá detectClipboardPreview', () => {
  const kernel = createTryMeKernel({ lang: 'vi', preset: 'suite' });
  const island = kernel.registerPlugin(dynamicIslandPlugin);
  try {
    const prevText = kernel.copyToClipboard('PieWheel trên Windows 11', { source: 'selection' });
    assert.equal(prevText?.kind, 'text');
    assert.equal(kernel.getState().clipboard.preview?.raw, 'PieWheel trên Windows 11');
    assert.match(kernel.getState().island.toast?.message || '', /Dynamic Island Clipboard/i);

    // Chọn mã màu vẫn nâng cấp sang preview màu + giữ toast xác nhận
    const prevColor = kernel.copyToClipboard('#539bf5', { source: 'selection' });
    assert.equal(prevColor?.kind, 'color');
    assert.equal(kernel.getState().clipboard.preview?.hex, '#539bf5');
    assert.match(kernel.getState().island.toast?.message || '', /#539bf5/);
  } finally {
    island.dispose();
    kernel.dispose();
  }
});
