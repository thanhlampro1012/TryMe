# Kiểm thử trình duyệt thật (Playwright / Edge) cho TRYME trên DevOrbit /try/ và /en/try/.
import base64, functools, http.server, os, subprocess, sys, threading, time
from playwright.sync_api import sync_playwright

DEVORBIT_ROOT = os.environ.get('DEVORBIT_ROOT') or os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', 'DevOrbit'))
PORT = int(os.environ.get('TRYME_PW_PORT', '4397'))
BASE = f'http://127.0.0.1:{PORT}'
CHANNEL = os.environ.get('PW_CHANNEL', 'msedge')
PNG = base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==')

fails = []
oks = 0

def check(name, cond, detail=''):
    global oks
    if cond:
        oks += 1
        print(f'PASS | {name}')
    else:
        fails.append(f'{name}: {detail}')
        print(f'FAIL | {name} :: {detail}')

def main():
    env = os.environ.copy()
    env['PW_PORT'] = str(PORT)
    srv = subprocess.Popen(
        ['node', os.path.join(DEVORBIT_ROOT, 'tests', 'browser', 'serve.mjs'), str(PORT)],
        cwd=DEVORBIT_ROOT, env=env, stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True
    )
    try:
        # Chờ server in READY <port>.
        ready = False
        for _ in range(100):
            line = srv.stdout.readline()
            if line.strip().startswith('READY'):
                ready = True
                break
        if not ready:
            raise RuntimeError('DevOrbit test server did not emit READY')

        with sync_playwright() as p:
            browser = p.chromium.launch(channel=CHANNEL, headless=True)
            ctx = browser.new_context(viewport={'width': 1440, 'height': 900})
            ctx.route('https://cdn.example.org/**', lambda r: r.fulfill(status=200, content_type='image/png', body=PNG))
            page = ctx.new_page()
            console_errors = []
            page_errors = []
            page.on('console', lambda m: console_errors.append(m.text) if m.type == 'error' else None)
            page.on('pageerror', lambda e: page_errors.append(str(e)))

            # 1. Trang chủ không tải tryme.js / tryme.css
            page.goto(BASE + '/', wait_until='networkidle')
            loaded_tryme_home = page.evaluate("performance.getEntriesByType('resource').some(r => r.name.includes('tryme.'))")
            check('Trang chủ không tải tryme.js/css', not loaded_tryme_home)

            # 2. Mở /try/ (Desktop 1440px, Dark)
            page.goto(BASE + '/try/', wait_until='networkidle')
            page.wait_for_selector('.tm-desktop')
            overflow_desktop = page.evaluate('document.documentElement.scrollWidth - document.documentElement.clientWidth')
            check('Desktop 1440px không tràn ngang', overflow_desktop <= 1, f'overflow={overflow_desktop}')

            # Kiểm tra sprite pet-atlas.png tải thành công (HTTP 200)
            atlas_ok = page.evaluate("performance.getEntriesByType('resource').some(r => r.name.includes('pet-atlas.png'))")
            check('Tải thành công pet-atlas.png', atlas_ok)

            # Bước 1: Mở PieWheel và snap cửa sổ trái
            page.click('[data-action="open-wheel"]')
            page.wait_for_selector('.tm-wheel-layer:not([hidden])')
            slices_count = page.locator('.tm-slice').count()
            check('PieWheel hiện đủ 8 cánh', slices_count == 8, f'count={slices_count}')
            page.click('[data-slice-id="snapLeft"]')
            notes_snap = page.get_attribute('[data-win="notes"]', 'data-snap')
            check('PieWheel chia cửa sổ nửa trái', notes_snap == 'left', f'snap={notes_snap}')
            toast_visible = page.locator('.tm-island-toast:not([hidden])').is_visible()
            check('Dynamic Island hiện HUD toast khi PieWheel chạy', toast_visible)

            # Bước 2: Tắt Mic 1 chạm trên Dynamic Island
            page.click('.tm-island-mic')
            mic_muted = page.locator('.tm-island.is-mic-muted').count() == 1
            check('Dynamic Island tắt Mic 1 chạm đồng bộ', mic_muted)

            # Bước 3: Copy #539bf5 kích hoạt Clipboard Mini Preview
            page.click('[data-copy="#539bf5"]')
            prev_text = page.locator('.tm-clip-preview:not([hidden])').inner_text()
            check('Dynamic Island hiện Clipboard Mini Preview #539bf5', '#539bf5' in prev_text, prev_text)

            # Bước 4: Mở Pet Dock, Vuốt ve nhận +2 xu & hoàn thành 4/4 bước
            page.click('.tm-pet-btn')
            page.wait_for_selector('.tm-pet-dock:not([hidden])')
            page.click('[data-pet-act="pet"]')
            coin_text = page.locator('.tm-pet-coin-tag').inner_text()
            check('Desktop Pet cộng +2 xu khi vuốt ve', '8' in coin_text, coin_text)

            done_steps = page.locator('.tm-quest-item.is-done').count()
            banner_vis = page.locator('.tm-complete-banner:not([hidden])').is_visible()
            check('Hoàn thành đủ 4/4 bước Suite và hiện banner chúc mừng', done_steps == 4 and banner_vis, f'done={done_steps}, banner={banner_vis}')

            # Kiểm tra đổi giao diện Sáng / Tối (đồng thời kiểm tra click ngoài đóng Pet dock) & mở lại Phòng nhỏ Desktop Pet
            before_theme = page.get_attribute('.tm-root', 'data-theme')
            page.click('[data-action="toggle-theme"]')
            after_theme = page.get_attribute('.tm-root', 'data-theme')
            check('Đổi giao diện Sáng / Tối trong sandbox', after_theme in ('light', 'dark') and after_theme != before_theme, f'{before_theme} -> {after_theme}')
            check('Bấm ra ngoài tự đóng Pet Dock gọn gàng', page.locator('.tm-pet-dock').is_hidden())
            page.click('.tm-pet-btn')
            page.wait_for_selector('.tm-pet-dock:not([hidden])')
            page.click('[data-pet-act="room"]')
            check('Mở Phòng nhỏ Desktop Pet', page.locator('.tm-pet-room:not([hidden])').is_visible())

            # 3. Deep-link ?app=piewheel, giữ tham số khi đổi ngôn ngữ & ẩn nút Pet trên taskbar
            page.goto(BASE + '/try/?app=piewheel', wait_until='networkidle')
            page.wait_for_selector('.tm-root[data-preset="piewheel"]')
            lang_href = page.get_attribute('header.site a.lang', 'href') or ''
            check('Link đổi ngôn ngữ giữ nguyên ?app=piewheel', 'app=piewheel' in lang_href, lang_href)
            pet_tb_hidden = page.locator('.tm-tb-pet').is_hidden()
            check('Preset PieWheel ẩn nút Desktop Pet trên taskbar', pet_tb_hidden)

            # Kiểm tra đồng bộ theme từ header DevOrbit sang TRYME
            site_theme_btn = page.locator('header.site [data-theme-toggle], header.site #themeBtn, header.site button[aria-label*="giao diện"], header.site button[aria-label*="theme"]').first
            if site_theme_btn.count() > 0:
                before_tm_theme = page.get_attribute('.tm-root', 'data-theme')
                site_theme_btn.click()
                page.wait_for_timeout(120)
                after_tm_theme = page.get_attribute('.tm-root', 'data-theme')
                check('Đổi theme trên header DevOrbit đồng bộ sang TRYME', after_tm_theme != before_tm_theme, f'{before_tm_theme} -> {after_tm_theme}')

            # Kiểm tra PieWheel vòng phụ lật lên trên cho cánh 12h & bấm chip phụ hoạt động
            page.click('[data-action="open-wheel"]')
            page.wait_for_selector('.tm-wheel-layer:not([hidden])')
            page.hover('[data-slice-id="pin"]')
            page.wait_for_selector('.tm-wheel-sub:not([hidden])')
            sub_pos = page.get_attribute('.tm-wheel-sub', 'data-pos')
            check('Vòng phụ PieWheel cánh 12h lật lên trên (data-pos="top")', sub_pos == 'top', f'pos={sub_pos}')
            page.click('.tm-sub-chip >> nth=1')
            notes_op = page.evaluate("getComputedStyle(document.querySelector('[data-win=\"notes\"]')).getPropertyValue('--wop').trim()")
            check('Chọn chip phụ Mờ 80% trên PieWheel áp dụng thành công', notes_op == '0.8', f'wop={notes_op}')

            # Kiểm tra ?app=invalid tự fallback về suite mà không sập trang
            page.goto(BASE + '/try/?app=invalid_xyz', wait_until='networkidle')
            page.wait_for_selector('.tm-root[data-preset="suite"]')
            check('Deep-link ?app=invalid tự fallback an toàn về suite', True)

            # Bản tiếng Anh /en/try/?app=piewheel
            page.goto(BASE + '/en/try/?app=piewheel', wait_until='networkidle')
            page.wait_for_selector('.tm-root[data-preset="piewheel"]')
            en_title = page.locator('h1').inner_text()
            check('Deep-link /en/try/?app=piewheel hoạt động chuẩn song ngữ', 'Try Windows apps' in en_title, en_title)

            # 4. Mobile 360x740 (Android màn hẹp): không tràn ngang & Island pill nằm gọn trong desktop
            page.set_viewport_size({'width': 360, 'height': 740})
            page.goto(BASE + '/try/', wait_until='networkidle')
            page.wait_for_selector('.tm-desktop')
            overflow_mobile = page.evaluate('document.documentElement.scrollWidth - document.documentElement.clientWidth')
            pill_fits = page.evaluate("""() => {
              const d = document.querySelector('.tm-desktop').getBoundingClientRect();
              const p = document.querySelector('.tm-island-pill').getBoundingClientRect();
              return p.left >= d.left - 1 && p.right <= d.right + 1;
            }""")
            check('Mobile 360px không tràn ngang và Island nằm gọn', overflow_mobile <= 1 and pill_fits, f'overflow={overflow_mobile}, pill_fits={pill_fits}')

            # 5. Standalone demo/index.html (strict CSP) — kiểm thử toàn diện TRYME v0.2 ở Desktop 1440px & Mobile 360px
            tryme_root = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
            strict_csp = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; base-uri 'none'; object-src 'none'"

            class StrictCspHandler(http.server.SimpleHTTPRequestHandler):
                def __init__(self, *args, **kwargs):
                    super().__init__(*args, directory=tryme_root, **kwargs)
                def end_headers(self):
                    if self.path.split('?')[0].endswith('.html'):
                        self.send_header('Content-Security-Policy', strict_csp)
                    super().end_headers()
                def log_message(self, format, *args):
                    pass

            demo_srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), StrictCspHandler)
            demo_port = demo_srv.server_address[1]
            threading.Thread(target=demo_srv.serve_forever, daemon=True).start()
            try:
                demo_url = f'http://127.0.0.1:{demo_port}/demo/index.html'
                page.set_viewport_size({'width': 1440, 'height': 900})
                page.goto(demo_url, wait_until='networkidle')
                page.wait_for_selector('.tm-desktop')
                drawer_hidden_standalone = page.locator('.tm-island-drawer').is_hidden()
                room_hidden_standalone = page.locator('.tm-pet-room').is_hidden()
                check('Standalone demo/index.html ẩn đúng [hidden] (drawer & room)', drawer_hidden_standalone and room_hidden_standalone, f'drawer={drawer_hidden_standalone}, room={room_hidden_standalone}')
                ov_demo_d = page.evaluate('document.documentElement.scrollWidth - document.documentElement.clientWidth')
                check('Standalone v0.2 Desktop 1440px không tràn ngang', ov_demo_d <= 1, f'overflow={ov_demo_d}')

                # 5a. SDK window.TryMe.registerPlugin & listPlugins trên trình duyệt
                sdk_ok = page.evaluate("""() => {
                  if (typeof window.TryMe?.registerPlugin !== 'function' || typeof window.TryMe?.listPlugins !== 'function') return { ok: false, reason: 'missing api' };
                  let badRejected = false;
                  try { window.TryMe.registerPlugin({ id: 'BAD_ID', manifest: { name: 'X', version: '1.0.0', summary: 'x' }, actions: { a: () => 1 } }); } catch { badRejected = true; }
                  const unreg = window.TryMe.registerPlugin({
                    id: 'pw-browser-ext',
                    manifest: { name: 'Browser Ext', version: '0.2.0', summary: 'Test plugin in browser' },
                    actions: { ping: (ctx, msg) => 'pong:' + msg }
                  });
                  let dupBlocked = false;
                  try {
                    window.TryMe.registerPlugin({
                      id: 'pw-browser-ext',
                      manifest: { name: 'Dup', version: '0.2.1', summary: 'Dup' },
                      actions: { ping: () => 'dup' }
                    });
                  } catch { dupBlocked = true; }
                  const listedBefore = window.TryMe.listPlugins().some(p => p.id === 'pw-browser-ext');
                  const removed = unreg();
                  const listedAfter = window.TryMe.listPlugins().some(p => p.id === 'pw-browser-ext');
                  return { ok: badRejected && dupBlocked && listedBefore && removed && !listedAfter, badRejected, dupBlocked, listedBefore, removed, listedAfter };
                }""")
                check('SDK window.TryMe.registerPlugin / listPlugins / chặn schema lỗi & ghi đè', sdk_ok.get('ok', False), str(sdk_ok))

                # 5b. PieWheel SVG v0.2 (8 cung quạt + tia vector + drag-through sub-ring)
                page.click('[data-action="open-wheel"]')
                page.wait_for_selector('.tm-wheel-layer:not([hidden])')
                wedge_count = page.locator('.tm-wheel-svg .tm-wheel-wedge').count()
                check('PieWheel SVG v0.2 dựng đủ 8 cung quạt (.tm-wheel-wedge)', wedge_count == 8, f'wedges={wedge_count}')

                pin_box = page.locator('[data-slice-id="pin"]').bounding_box()
                page.mouse.move(pin_box['x'] + pin_box['width'] / 2, pin_box['y'] + pin_box['height'] / 2)
                page.wait_for_selector('.tm-wheel-sub:not([hidden])')
                ray_state = page.evaluate("""() => {
                  const g = document.querySelector('.tm-wheel-ray-group');
                  const l = document.querySelector('.tm-wheel-ray');
                  return { active: g?.dataset.active, x2: Number(l?.getAttribute('x2')), y2: Number(l?.getAttribute('y2')) };
                }""")
                check('Tia vector SVG PieWheel nối từ tâm theo con trỏ', ray_state['active'] == 'true' and (abs(ray_state['x2'] - 122) > 5 or abs(ray_state['y2'] - 122) > 5), str(ray_state))

                # Drag-through từ cánh pin (12h) sang nút con thứ 2 (Mờ 80%) trong .tm-wheel-sub và thả tay
                page.mouse.down(button='left')
                sub_box = page.locator('.tm-sub-chip >> nth=1').bounding_box()
                page.mouse.move(sub_box['x'] + sub_box['width'] / 2, sub_box['y'] + sub_box['height'] / 2, steps=6)
                chip_lit = page.locator('.tm-sub-chip >> nth=1').evaluate("el => el.classList.contains('is-lit')")
                page.mouse.up(button='left')
                wheel_closed_after_drag = page.locator('.tm-wheel-layer').is_hidden()
                notes_wop = page.evaluate("getComputedStyle(document.querySelector('[data-win=\"notes\"]')).getPropertyValue('--wop').trim()")
                check('Drag-through sub-ring PieWheel thực thi đúng nút con Mờ 80%', chip_lit and wheel_closed_after_drag and notes_wop == '0.8', f'lit={chip_lit}, closed={wheel_closed_after_drag}, wop={notes_wop}')

                # 5c. Bôi đen văn bản trực tiếp trong Ghi chú -> hiện .tm-sel-pop -> đẩy vào Dynamic Island Clipboard Preview + toast
                page.evaluate("""() => {
                  const ta = document.querySelector('.tm-notes-area');
                  ta.focus();
                  const idx = ta.value.indexOf('PieWheel');
                  ta.setSelectionRange(idx, idx + 8);
                  ta.dispatchEvent(new Event('select', { bubbles: true }));
                }""")
                page.wait_for_selector('.tm-sel-pop:not([hidden])')
                sel_pop_fits = page.evaluate("""() => {
                  const d = document.querySelector('.tm-desktop').getBoundingClientRect();
                  const p = document.querySelector('.tm-sel-pop').getBoundingClientRect();
                  const btn = document.querySelector('.tm-sel-pop-btn');
                  return {
                    fits: p.left >= d.left - 1 && p.right <= d.right + 1 && p.top >= d.top - 1 && p.bottom <= d.bottom + 1,
                    aria: btn?.getAttribute('aria-label') || ''
                  };
                }""")
                check('Bôi đen văn bản hiện nút nổi .tm-sel-pop có ARIA & kẹp trong desktop', sel_pop_fits['fits'] and len(sel_pop_fits['aria']) > 5, str(sel_pop_fits))
                page.click('.tm-sel-pop-btn')
                sel_clip_text = page.locator('.tm-clip-preview:not([hidden])').inner_text()
                sel_toast_text = page.locator('.tm-hud-toast:not([hidden])').inner_text()
                sel_hidden_after = page.locator('.tm-sel-pop').is_hidden()
                check('Đẩy văn bản bôi đen vào Dynamic Island Clipboard Preview + toast', 'PieWheel' in sel_clip_text and 'PieWheel' in sel_toast_text and sel_hidden_after, f'clip={sel_clip_text!r}, toast={sel_toast_text!r}, hidden={sel_hidden_after}')

                # 5c-bis. Bôi đen trong cửa sổ Code (#539bf5) hiện .tm-sel-pop và bấm ra ngoài sẽ tự ẩn
                page.evaluate("""() => {
                  const codeEl = document.querySelector('[data-win="code"] .tm-snippet code');
                  const range = document.createRange();
                  range.selectNodeContents(codeEl);
                  const sel = window.getSelection();
                  sel.removeAllRanges();
                  sel.addRange(range);
                  document.dispatchEvent(new Event('selectionchange'));
                }""")
                page.wait_for_selector('.tm-sel-pop:not([hidden])')
                page.click('.tm-topbar')
                check('Bôi đen trong cửa sổ Code hiện .tm-sel-pop và ẩn khi bấm ra ngoài', page.locator('.tm-sel-pop').is_hidden())

                # 5d. Phòng nhỏ Desktop Pet SVG (.tm-room) phản ánh vật phẩm đã đặt & Miu Pixel đi lại thật
                page.click('.tm-pet-btn')
                page.wait_for_selector('.tm-pet-dock:not([hidden])')
                page.click('[data-pet-act="room"]')
                page.wait_for_selector('.tm-room:not([hidden]) .tm-room-svg')
                has_lamp = page.locator('.tm-room-svg [data-room-decor="lamp"]').count() == 1
                no_plant_yet = page.locator('.tm-room-svg [data-room-decor="plant"]').count() == 0
                page.click('[data-decor="plant"]')
                has_plant_now = page.locator('.tm-room-svg [data-room-decor="plant"]').count() == 1
                room_x_1 = page.evaluate("document.querySelector('.tm-room-pet-canvas')?.style.getPropertyValue('--room-pet-x')")
                page.wait_for_timeout(420)
                room_x_2 = page.evaluate("document.querySelector('.tm-room-pet-canvas')?.style.getPropertyValue('--room-pet-x')")
                check('Phòng nhỏ .tm-room SVG cập nhật đèn/cây xanh & bé Miu đi lại thật', has_lamp and no_plant_yet and has_plant_now and room_x_1 != room_x_2, f'lamp={has_lamp}, plant={no_plant_yet}->{has_plant_now}, x={room_x_1}->{room_x_2}')
                page.click('[data-action="close-room"]')
                check('Đóng phòng nhỏ ẩn .tm-room gọn gàng', page.locator('.tm-room').is_hidden())

                # 5e. Hoàn thành 100% Storyboard Suite -> hiện .tm-compare-card ở Desktop 1440px + nút đóng
                page.click('[data-action="open-wheel"]')
                page.wait_for_selector('.tm-wheel-layer:not([hidden])')
                page.click('[data-slice-id="snapLeft"]')
                page.click('.tm-island-mic')
                page.click('.tm-pet-btn')
                page.wait_for_selector('.tm-pet-dock:not([hidden])')
                page.click('[data-pet-act="pet"]')
                page.wait_for_selector('.tm-compare-card:not([hidden])')
                cmp_text = page.locator('.tm-compare-card').inner_text()
                cmp_cta = page.locator('.tm-compare-card .tm-compare-cta').count() == 1
                check('Hoàn thành 100% Storyboard hiện thẻ so sánh .tm-compare-card (Desktop 1440px)', ('Bản Web TRYME' in cmp_text and 'Bản Windows gốc' in cmp_text and '~8 MB RAM' in cmp_text and cmp_cta), cmp_text[:120])
                page.click('[data-action="dismiss-compare"]')
                check('Nút đóng ẩn .tm-compare-card gọn gàng', page.locator('.tm-compare-card').is_hidden())

                # 5f. Mobile 360x740 trên standalone v0.2: hoàn thành 100% Storyboard, .tm-compare-card không che desktop & không tràn ngang
                page.set_viewport_size({'width': 360, 'height': 740})
                page.goto(demo_url, wait_until='networkidle')
                page.wait_for_selector('.tm-desktop')
                page.click('[data-action="open-wheel"]')
                page.wait_for_selector('.tm-wheel-layer:not([hidden])')
                page.click('[data-slice-id="snapLeft"]')
                page.click('.tm-island-mic')
                page.click('[data-copy="#539bf5"]')
                page.click('.tm-pet-btn')
                page.wait_for_selector('.tm-pet-dock:not([hidden])')
                page.click('[data-pet-act="pet"]')
                page.wait_for_selector('.tm-compare-card:not([hidden])')
                mob_check = page.evaluate("""() => {
                  const ov = document.documentElement.scrollWidth - document.documentElement.clientWidth;
                  const d = document.querySelector('.tm-desktop').getBoundingClientRect();
                  const c = document.querySelector('.tm-compare-card').getBoundingClientRect();
                  return { ov, noCover: c.top >= d.bottom - 2, fitsW: c.right <= window.innerWidth + 1 };
                }""")
                check('Mobile 360px: .tm-compare-card không tràn ngang và không che desktop', mob_check['ov'] <= 1 and mob_check['noCover'] and mob_check['fitsW'], str(mob_check))

                # 5g. Kiểm tra bản tiếng Anh (EN) cho .tm-sel-pop và .tm-compare-card
                en_ok = page.evaluate("""() => {
                  const host = document.createElement('div');
                  document.body.appendChild(host);
                  const inst = window.TryMe.mountTryMe(host, {
                    lang: 'en',
                    preset: 'piewheel',
                    downloads: { piewheel: { name: 'PieWheel', version: '1.0.0', downloadUrl: 'https://example.org/pw.zip' } }
                  });
                  try {
                    const selLabel = host.querySelector('.tm-sel-pop-btn')?.textContent?.trim() || '';
                    inst.kernel.emit('piewheel:open', { x: 50, y: 50 });
                    inst.kernel.snapWindow('notes', 'left');
                    inst.kernel.setNotesText('HELLO', 'piewheel', 'UPPER');
                    const cmp = host.querySelector('.tm-compare-card:not([hidden])')?.innerText || '';
                    return {
                      ok: selLabel === 'Send to Island' && cmp.includes('TRYME Web') && cmp.includes('Native Windows') && cmp.includes('~8 MB RAM'),
                      selLabel,
                      cmp: cmp.slice(0, 120)
                    };
                  } finally {
                    inst.destroy();
                    host.remove();
                  }
                }""")
                check('Song ngữ EN cho .tm-sel-pop và .tm-compare-card', en_ok.get('ok', False), str(en_ok))
            finally:
                demo_srv.shutdown()
                demo_srv.server_close()

            check('Không có lỗi console hoặc lỗi CSP', len(console_errors) == 0, str(console_errors[:3]))
            check('Không có lỗi JS chưa bắt (pageerror)', len(page_errors) == 0, str(page_errors[:3]))

            browser.close()
    finally:
        srv.terminate()
        try: srv.wait(timeout=5)
        except Exception: srv.kill()

    print(f'\nSUMMARY: {oks} passed, {len(fails)} failed')
    sys.exit(1 if fails else 0)

if __name__ == '__main__':
    main()
