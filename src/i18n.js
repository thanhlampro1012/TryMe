// Song ngữ VI / EN và bộ icon SVG sắc nét (không dùng emoji làm icon điều khiển UI).

export const STRINGS = {
  vi: {
    brand: 'TRYME',
    suiteName: 'Trọn bộ Windows',
    suiteDesc: 'PieWheel + Dynamic Island + Desktop Pet phối hợp trực tiếp trên cùng một màn hình.',
    apps: {
      suite: { label: 'Trọn bộ (3 app)', short: 'Trọn bộ', tagline: 'Thử cả 3 công cụ Windows phối hợp với nhau.' },
      piewheel: { label: 'PieWheel', short: 'PieWheel', tagline: 'Menu tròn 8 cánh: giữ chuột phải hoặc Space → kéo → thả.' },
      'dynamic-island': { label: 'Dynamic Island', short: 'Dynamic Island', tagline: 'Viên thuốc đầu màn hình: tắt Mic 1 chạm, Clipboard Preview, Live Activity.' },
      'desktop-pet': { label: 'Desktop Pet', short: 'Desktop Pet', tagline: 'Bạn nhỏ pixel đi dọc taskbar: vuốt ve, tập trung nhận xu, trang trí phòng.' }
    },
    controls: {
      openWheel: 'Mở PieWheel',
      openWheelHint: 'Giữ chuột phải trên nền, giữ Space hoặc bấm nút này',
      toggleTheme: 'Đổi giao diện Sáng / Tối',
      resetSandbox: 'Đặt lại phòng thử',
      controlsToolbar: 'Thanh điều khiển TRYME',
      appsTabs: 'Chọn ứng dụng thử',
      desktopRegion: 'Màn hình Windows 11 giả lập',
      guideSidebar: 'Hướng dẫn tương tác',
      notesLabel: 'Nội dung ghi chú học tập',
      textModes: ['HOA', 'thường', 'Bỏ dấu', 'JSON'],
      snapBadges: { left: 'NỬA TRÁI', right: 'NỬA PHẢI', max: 'PHÓNG TO', center: 'CĂN GIỮA' },
      micOn: 'Mic đang bật',
      micOff: 'Mic đã tắt',
      dndOn: 'Không làm phiền: Bật',
      dndOff: 'Không làm phiền: Tắt',
      ghostOn: 'Chế độ Ẩn (OBS)',
      ghostOff: 'Đang hiện bình thường',
      snapLeft: 'Chia nửa trái',
      snapRight: 'Chia nửa phải',
      maximize: 'Phóng to / Khôi phục',
      pin: 'Ghim luôn ở trên',
      unpin: 'Bỏ ghim trên cùng',
      close: 'Đóng',
      copy: 'Sao chép',
      copied: 'Đã chép!',
      play: 'Phát nhạc',
      pause: 'Tạm dừng',
      startDownload: 'Thử tải bản mẫu',
      downloading: 'Đang tải…',
      downloadDone: 'Tải xong bản mẫu',
      quickNotePlaceholder: 'Gõ "10s Họp nhóm" hoặc ghi chú nhanh…',
      quickNoteSend: 'Lưu',
      petButton: 'Vuốt ve',
      feedButton: 'Cho ăn',
      focusButton: 'Tập trung 10s',
      focusRunning: 'Đang tập trung…',
      roomButton: 'Phòng nhỏ',
      coins: 'xu',
      downloadReal: 'Tải bản Windows thật',
      viewRepo: 'Xem mã nguồn GitHub',
      stepProgress: (done, total) => `Tiến độ thử: ${done}/${total} bước`,
      allDoneTitle: 'Bạn đã trải nghiệm trọn vẹn!',
      allDoneBody: 'Sẵn sàng dùng bản gốc siêu nhẹ ngay trên Windows 10/11 thật chưa?',
      mobileHint: 'Chạm các nút bên dưới để trải nghiệm mượt trên màn hình nhỏ.',
      sendToIsland: 'Đẩy lên Island',
      sendToIslandAria: 'Đẩy đoạn văn bản đang bôi đen vào Dynamic Island Clipboard Preview'
    },
    compare: {
      ariaLabel: 'So sánh bản Web TRYME và bản Windows gốc',
      title: 'Bản Web vs Bản Windows gốc',
      webTitle: 'Bản Web TRYME',
      webSub: '0 cài đặt, mô phỏng nhanh',
      webPoints: ['Chạy ngay trên trình duyệt, không cần tải', 'Mô phỏng 3 công cụ trong hộp cát an toàn'],
      nativeTitle: 'Bản Windows gốc',
      nativeSub: '~8 MB RAM, chạy trên mọi app thật',
      nativePoints: ['Tắt Mic, ghim & chia cửa sổ toàn Windows', 'Nhị phân Win32 siêu nhẹ, không Electron'],
      ctaDownload: 'Tải bản Windows gốc',
      ctaRepo: 'Xem bản gốc trên GitHub'
    },
    windows: {
      notes: {
        title: 'Ghi chú · Study Notes',
        defaultText: 'Khám phá PieWheel cùng Dynamic Island trên Windows 11',
        helper: 'Chọn văn bản hoặc mở PieWheel → cánh 10h (Text Tools) để đổi HOA, bỏ dấu hoặc định dạng JSON.'
      },
      code: {
        title: 'Trình soạn · theme.css',
        helper: 'Bấm Sao chép một mẫu bên dưới để xem Dynamic Island bật Clipboard Mini Preview tức thì.'
      },
      media: {
        title: 'Nhạc & Tải xuống',
        helper: 'Phát nhạc để xem lời đồng bộ, hoặc bấm tải bản mẫu để xem Live Activity trên Dynamic Island.'
      }
    },
    slices: {
      pin: { label: 'Ghim / Mờ', short: 'Ghim', sub: ['Ghim trên cùng', 'Mờ 80%', 'Mờ 55%', 'Rõ 100%'] },
      snaplens: { label: 'SnapLens', short: 'SnapLens', sub: ['Quét OCR mẫu', 'Ghim thẻ ảnh', 'Soi mã màu'] },
      snapRight: { label: 'Nửa phải', short: 'Phải', sub: ['Nửa phải', 'Phóng to', 'Căn giữa'] },
      context: { label: 'Theo app', short: 'Theo app', sub: ['Tắt/bật Mic', 'Ghi chú nhanh', 'Copy mẫu'] },
      island: { label: 'Island', short: 'Island', sub: ['Mở Island', 'Tắt/bật Mic', 'Hẹn giờ 10s'] },
      history: { label: 'Lịch sử', short: 'Lịch sử', sub: ['Mở Clipboard', 'Xem SnapLens'] },
      snapLeft: { label: 'Nửa trái', short: 'Trái', sub: ['Nửa trái', 'Khôi phục', 'Căn giữa'] },
      textTools: { label: 'Text Tools', short: 'Chữ', sub: ['VIẾT HOA', 'viết thường', 'Bỏ dấu', 'Format JSON'] }
    },
    island: {
      ready: 'Dynamic Island · Sẵn sàng',
      micMutedToast: 'Đã tắt Microphone toàn máy (đồng bộ PieWheel)',
      micLiveToast: 'Đã bật lại Microphone',
      dndToast: on => on ? 'Đã bật Không làm phiền (DND)' : 'Đã tắt Không làm phiền',
      ghostToast: on => on ? 'Ghost Mode: Ẩn Island khi chia sẻ màn hình' : 'Đã tắt Ghost Mode',
      snapToast: pos => ({ left: 'Đã ghim cửa sổ nửa trái', right: 'Đã ghim cửa sổ nửa phải', max: 'Đã phóng to cửa sổ', center: 'Đã căn giữa cửa sổ', normal: 'Đã khôi phục kích thước cửa sổ' }[pos] || 'Đã sắp xếp cửa sổ'),
      pinToast: on => on ? 'Đã ghim cửa sổ luôn nổi trên cùng' : 'Đã bỏ ghim cửa sổ',
      opacityToast: pct => `Độ mờ cửa sổ: ${pct}%`,
      textToast: mode => `PieWheel Text Tools: ${mode} (Island đã bỏ qua clipboard tạm)`,
      ocrToast: 'SnapLens OCR: "TRYME · 0 cài đặt, thử ngay trên web"',
      ocrBody: 'TRYME · 0 cài đặt, thử ngay trên trình duyệt',
      colorBody: 'rgb(83, 155, 245) · Tương phản 6.2:1 trên #22272e',
      noteSaved: txt => `Đã lưu ghi chú: "${txt}"`,
      timerStarted: (sec, label) => `Đếm ngược ${sec}s${label ? ' · ' + label : ''}`,
      focusDone: coins => `Hoàn thành phiên tập trung! Bé nhận +${coins} xu`,
      petToast: msg => `Desktop Pet · ${msg}`,
      colorLabel: 'Xem trước mã màu',
      mathLabel: 'Tính nhanh biểu thức',
      translateLabel: 'Dịch nhanh EN → VI',
      selectionLabel: 'Văn bản vừa chọn',
      selectionToast: txt => `Đã đẩy vào Dynamic Island Clipboard: "${txt.length > 36 ? txt.slice(0, 36) + '…' : txt}"`,
      tabs: { quick: 'Nhanh', clip: 'Clipboard', music: 'Nhạc' },
      captureTitle: 'Ghi chú & Hẹn giờ nhanh'
    },
    pet: {
      name: 'Miu Pixel',
      greet: 'Chào bạn! Chạm vào mình hoặc bật phiên tập trung 10s nhé.',
      petted: 'Miu thích lắm! (+2 xu)',
      fed: 'Ngon quá! Đầy năng lượng (+3 xu)',
      focusing: 'Đang tập trung cùng bạn…',
      finished: 'Xuất sắc! Đã ghi vào Nhật ký (+10 xu)',
      cosmeticEquipped: name => `Đã trang bị: ${name}`,
      cosmeticUnequipped: name => `Đã tháo: ${name}`,
      cosmeticUnlocked: name => `Đã mở khóa & trang bị: ${name}`,
      decorPlaced: name => `Đã đặt trong phòng: ${name}`,
      decorRemoved: name => `Đã cất khỏi phòng: ${name}`,
      notEnoughCoins: need => `Cần ${need} xu (vuốt ve hoặc tập trung để kiếm thêm!)`,
      roomTitle: 'Phòng nhỏ của Miu Pixel',
      roomHint: 'Chọn phụ kiện và đồ trang trí bằng xu vừa kiếm được.',
      roomSceneLabel: items => items ? `Phòng nhỏ của Miu Pixel với ${items}` : 'Phòng nhỏ ấm cúng của Miu Pixel',
      diaryTitle: 'Nhật ký tập trung',
      diaryEmpty: 'Chưa có phiên nào — bấm Tập trung 10s để ghi nhận.',
      cosmetics: {
        'hat-cozy': 'Mũ len ấm',
        'scarf-warm': 'Khăn choàng',
        'star-charm': 'Bùa sao'
      },
      decors: {
        lamp: 'Đèn bàn ấm',
        plant: 'Chậu cây nhỏ',
        books: 'Kệ sách mini',
        poster: 'Tranh quỹ đạo'
      }
    },
    quests: {
      suite: [
        { id: 'snap', title: 'Mở PieWheel & chia cửa sổ', hint: 'Giữ chuột phải (hoặc bấm nút Mở PieWheel) → chọn Nửa trái hoặc Nửa phải.' },
        { id: 'mic', title: 'Tắt Mic 1 chạm đồng bộ Island', hint: 'Bấm chấm Mic trên Dynamic Island, hoặc chọn chip Tắt/bật Mic trong PieWheel.' },
        { id: 'clip', title: 'Xem Clipboard Mini Preview', hint: 'Trong cửa sổ theme.css, bấm Sao chép #539bf5 hoặc (12+8)*3.' },
        { id: 'pet', title: 'Tập trung cùng Desktop Pet', hint: 'Chạm Miu Pixel ở thanh taskbar → bấm Tập trung 10s (hoặc Vuốt ve).' }
      ],
      piewheel: [
        { id: 'open', title: 'Bật vòng menu PieWheel', hint: 'Giữ chuột phải trên nền, giữ Space hoặc bấm nút Mở PieWheel.' },
        { id: 'snap', title: 'Chia đôi cửa sổ bằng 1 cử chỉ', hint: 'Kéo sang cánh 9h (Nửa trái) hoặc 3h (Nửa phải) rồi thả.' },
        { id: 'text', title: 'Biến đổi văn bản với Text Tools', hint: 'Mở PieWheel → cánh 10h (Text Tools) để đổi HOA hoặc Bỏ dấu.' }
      ],
      'dynamic-island': [
        { id: 'mic', title: 'Tắt/bật Mic toàn máy 1 chạm', hint: 'Bấm trực tiếp chấm Mic ở đầu Dynamic Island.' },
        { id: 'clip', title: 'Kích hoạt Clipboard Mini Preview', hint: 'Bấm Sao chép #539bf5 hoặc (12+8)*3 trong cửa sổ theme.css.' },
        { id: 'live', title: 'Xem Live Activity nền', hint: 'Bấm Thử tải bản mẫu ở cửa sổ Nhạc & Tải xuống (hoặc mở Island hẹn giờ).' }
      ],
      'desktop-pet': [
        { id: 'pet', title: 'Chạm & tương tác bé trên taskbar', hint: 'Bấm vào Miu Pixel ở thanh taskbar → chọn Vuốt ve hoặc Cho ăn.' },
        { id: 'focus', title: 'Chạy phiên tập trung 10 giây', hint: 'Bấm Tập trung 10s để xem bé đồng hành và hiện bộ đếm trên Island.' },
        { id: 'room', title: 'Đội phụ kiện hoặc bày phòng nhỏ', hint: 'Mở Phòng nhỏ để đội mũ/khăn hoặc đặt đèn, chậu cây bằng xu.' }
      ]
    }
  },
  en: {
    brand: 'TRYME',
    suiteName: 'Windows Productivity Suite',
    suiteDesc: 'PieWheel + Dynamic Island + Desktop Pet working together on one live desktop.',
    apps: {
      suite: { label: 'Full Suite (3 apps)', short: 'Full Suite', tagline: 'Try all three Windows tools working together in real time.' },
      piewheel: { label: 'PieWheel', short: 'PieWheel', tagline: '8-slice radial menu: hold Right-Click or Space → flick → release.' },
      'dynamic-island': { label: 'Dynamic Island', short: 'Dynamic Island', tagline: 'Top-edge pill: 1-tap Mic Mute, Clipboard Mini Preview, Live Activity.' },
      'desktop-pet': { label: 'Desktop Pet', short: 'Desktop Pet', tagline: 'Taskbar pixel companion: pet, focus timer for coins, cozy mini room.' }
    },
    controls: {
      openWheel: 'Open PieWheel',
      openWheelHint: 'Hold Right-Click on the desktop, hold Space, or press this button',
      toggleTheme: 'Toggle Light / Dark wallpaper',
      resetSandbox: 'Reset sandbox',
      controlsToolbar: 'TRYME Controls',
      appsTabs: 'Select demo app',
      desktopRegion: 'Virtual Windows 11 Desktop',
      guideSidebar: 'Interactive Guide',
      notesLabel: 'Study Notes text',
      textModes: ['UPPER', 'lower', 'ASCII', 'JSON'],
      snapBadges: { left: 'LEFT', right: 'RIGHT', max: 'MAX', center: 'CENTER' },
      micOn: 'Mic live',
      micOff: 'Mic muted',
      dndOn: 'Do Not Disturb: On',
      dndOff: 'Do Not Disturb: Off',
      ghostOn: 'Ghost Mode (OBS hidden)',
      ghostOff: 'Visible normally',
      snapLeft: 'Snap left half',
      snapRight: 'Snap right half',
      maximize: 'Maximize / Restore',
      pin: 'Pin always on top',
      unpin: 'Unpin from top',
      close: 'Close',
      copy: 'Copy',
      copied: 'Copied!',
      play: 'Play track',
      pause: 'Pause',
      startDownload: 'Simulate download',
      downloading: 'Downloading…',
      downloadDone: 'Sample downloaded',
      quickNotePlaceholder: 'Type "10s Standup" or a quick note…',
      quickNoteSend: 'Save',
      petButton: 'Pet',
      feedButton: 'Feed',
      focusButton: 'Focus 10s',
      focusRunning: 'Focusing…',
      roomButton: 'Mini Room',
      coins: 'coins',
      downloadReal: 'Download for Windows',
      viewRepo: 'View on GitHub',
      stepProgress: (done, total) => `Interactive tour: ${done}/${total} steps`,
      allDoneTitle: 'You experienced the real workflow!',
      allDoneBody: 'Ready to install the ultra-light native app on Windows 10/11?',
      mobileHint: 'Tap the controls below for a touch-friendly interactive preview.',
      sendToIsland: 'Send to Island',
      sendToIslandAria: 'Send selected text to Dynamic Island Clipboard Preview'
    },
    compare: {
      ariaLabel: 'Compare TRYME Web and Native Windows version',
      title: 'Web Preview vs Native Windows',
      webTitle: 'TRYME Web',
      webSub: 'Zero install, instant simulation',
      webPoints: ['Runs directly in browser with zero setup', 'Simulates all 3 tools inside a safe sandbox'],
      nativeTitle: 'Native Windows',
      nativeSub: '~8 MB RAM, works across all real apps',
      nativePoints: ['System-wide Mic mute, pin & window snap', 'Ultra-light native Win32, zero Electron'],
      ctaDownload: 'Download Native Windows',
      ctaRepo: 'View Native App on GitHub'
    },
    windows: {
      notes: {
        title: 'Notes · Study Notes',
        defaultText: 'Explore PieWheel and Dynamic Island on Windows 11',
        helper: 'Open PieWheel → 10 o’clock (Text Tools) to switch case, strip accents, or format JSON.'
      },
      code: {
        title: 'Editor · theme.css',
        helper: 'Click Copy on any snippet below to trigger Dynamic Island’s Clipboard Mini Preview.'
      },
      media: {
        title: 'Music & Downloads',
        helper: 'Play a track for synced lyrics, or start a sample download to watch Live Activity.'
      }
    },
    slices: {
      pin: { label: 'Pin / Opacity', short: 'Pin', sub: ['Pin on top', '80% opacity', '55% opacity', '100% solid'] },
      snaplens: { label: 'SnapLens', short: 'SnapLens', sub: ['Quick OCR', 'Pin card', 'Color picker'] },
      snapRight: { label: 'Snap Right', short: 'Right', sub: ['Right half', 'Maximize', 'Center'] },
      context: { label: 'App Action', short: 'App', sub: ['Toggle Mic', 'Quick Note', 'Copy sample'] },
      island: { label: 'Island', short: 'Island', sub: ['Open Island', 'Toggle Mic', '10s Timer'] },
      history: { label: 'History', short: 'History', sub: ['Clipboard', 'SnapLens Log'] },
      snapLeft: { label: 'Snap Left', short: 'Left', sub: ['Left half', 'Restore', 'Center'] },
      textTools: { label: 'Text Tools', short: 'Text', sub: ['UPPERCASE', 'lowercase', 'Strip accents', 'Format JSON'] }
    },
    island: {
      ready: 'Dynamic Island · Ready',
      micMutedToast: 'Global Microphone muted (synced with PieWheel)',
      micLiveToast: 'Microphone unmuted',
      dndToast: on => on ? 'Do Not Disturb enabled' : 'Do Not Disturb disabled',
      ghostToast: on => on ? 'Ghost Mode: Hidden from screen sharing' : 'Ghost Mode disabled',
      snapToast: pos => ({ left: 'Window snapped to left half', right: 'Window snapped to right half', max: 'Window maximized', center: 'Window centered', normal: 'Window restored' }[pos] || 'Window updated'),
      pinToast: on => on ? 'Window pinned always on top' : 'Window unpinned',
      opacityToast: pct => `Window opacity: ${pct}%`,
      textToast: mode => `PieWheel Text Tools: ${mode} (Island ignored temp clipboard)`,
      ocrToast: 'SnapLens OCR: "TRYME · Zero install, try live in browser"',
      ocrBody: 'TRYME · Zero install, try live in browser',
      colorBody: 'rgb(83, 155, 245) · Contrast 6.2:1 on #22272e',
      noteSaved: txt => `Quick note saved: "${txt}"`,
      timerStarted: (sec, label) => `Countdown ${sec}s${label ? ' · ' + label : ''}`,
      focusDone: coins => `Focus session complete! Buddy earned +${coins} coins`,
      petToast: msg => `Desktop Pet · ${msg}`,
      colorLabel: 'Color Swatch Preview',
      mathLabel: 'Instant Math',
      translateLabel: 'Quick Translate EN → VI',
      selectionLabel: 'Selected Text',
      selectionToast: txt => `Sent to Dynamic Island Clipboard: "${txt.length > 36 ? txt.slice(0, 36) + '…' : txt}"`,
      tabs: { quick: 'Quick', clip: 'Clipboard', music: 'Music' },
      captureTitle: 'Quick Note & Timer'
    },
    pet: {
      name: 'Miu Pixel',
      greet: 'Hi! Tap me or start a 10-second focus sprint.',
      petted: 'Miu loves that! (+2 coins)',
      fed: 'Yummy! Energy restored (+3 coins)',
      focusing: 'Focusing alongside you…',
      finished: 'Awesome! Logged in Focus Diary (+10 coins)',
      cosmeticEquipped: name => `Equipped: ${name}`,
      cosmeticUnequipped: name => `Unequipped: ${name}`,
      cosmeticUnlocked: name => `Unlocked & equipped: ${name}`,
      decorPlaced: name => `Placed in room: ${name}`,
      decorRemoved: name => `Removed from room: ${name}`,
      notEnoughCoins: need => `Needs ${need} coins (pet or focus to earn more!)`,
      roomTitle: 'Miu Pixel’s Mini Room',
      roomHint: 'Equip cosmetics or decorate using the coins you earned.',
      roomSceneLabel: items => items ? `Miu Pixel’s Mini Room featuring ${items}` : 'Miu Pixel’s cozy Mini Room',
      diaryTitle: 'Focus Diary',
      diaryEmpty: 'No focus sprints yet — press Focus 10s to log one.',
      cosmetics: {
        'hat-cozy': 'Cozy Hat',
        'scarf-warm': 'Warm Scarf',
        'star-charm': 'Star Charm'
      },
      decors: {
        lamp: 'Warm Desk Lamp',
        plant: 'Potted Plant',
        books: 'Mini Bookshelf',
        poster: 'Orbit Poster'
      }
    },
    quests: {
      suite: [
        { id: 'snap', title: 'Open PieWheel & snap a window', hint: 'Hold Right-Click (or click Open PieWheel) → pick Snap Left or Snap Right.' },
        { id: 'mic', title: '1-tap Mic Mute synced to Island', hint: 'Click the Mic indicator on Dynamic Island, or trigger Toggle Mic in PieWheel.' },
        { id: 'clip', title: 'Trigger Clipboard Mini Preview', hint: 'In theme.css, click Copy on #539bf5 or (12+8)*3.' },
        { id: 'pet', title: 'Interact or focus with Desktop Pet', hint: 'Click Miu Pixel on the taskbar → start Focus 10s (or Pet).' }
      ],
      piewheel: [
        { id: 'open', title: 'Summon the PieWheel menu', hint: 'Hold Right-Click on the desktop, hold Space, or press Open PieWheel.' },
        { id: 'snap', title: 'Snap a window in one gesture', hint: 'Drag to 9 o’clock (Snap Left) or 3 o’clock (Snap Right) and release.' },
        { id: 'text', title: 'Transform text with Text Tools', hint: 'Open PieWheel → 10 o’clock (Text Tools) for UPPERCASE or Strip accents.' }
      ],
      'dynamic-island': [
        { id: 'mic', title: '1-tap Global Mic Mute', hint: 'Click the orange/red Mic indicator on Dynamic Island.' },
        { id: 'clip', title: 'Test Clipboard Mini Preview', hint: 'Click Copy on #539bf5 or (12+8)*3 in theme.css.' },
        { id: 'live', title: 'Watch Live Activity in action', hint: 'Click Simulate download in Music & Downloads (or start a timer in Island).' }
      ],
      'desktop-pet': [
        { id: 'pet', title: 'Pet or feed your taskbar buddy', hint: 'Click Miu Pixel on the taskbar → choose Pet or Feed.' },
        { id: 'focus', title: 'Complete a 10s focus sprint', hint: 'Click Focus 10s to watch Miu focus and sync countdown to Island.' },
        { id: 'room', title: 'Equip gear or decorate Mini Room', hint: 'Open Mini Room to equip a hat/scarf or toggle desk decor.' }
      ]
    }
  }
};

export function getLang(lang) {
  return String(lang || '').toLowerCase().startsWith('en') ? 'en' : 'vi';
}

export function t(lang) {
  return STRINGS[getLang(lang)];
}

// Icon SVG thuần (stroke 1.8, kích thước 16x16), đảm bảo đồng nhất và tương phản cao.
const ICON_PATHS = {
  wheel: '<circle cx="8" cy="8" r="6.2"/><circle cx="8" cy="8" r="2"/><path d="M8 1.8v4.2M8 10v4.2M1.8 8h4.2M10 8h4.2"/>',
  mic: '<rect x="5.5" y="1.8" width="5" height="8" rx="2.5"/><path d="M3.2 7.8a4.8 4.8 0 0 0 9.6 0M8 12.6v2.1M5.5 14.7h5"/>',
  micOff: '<path d="M2 2l12 12"/><path d="M6 4.1V3.5a2 2 0 0 1 4 0v4.3"/><path d="M12.7 8.4a4.8 4.8 0 0 1-.8 2.4M3.3 7.8a4.8 4.8 0 0 0 7.1 4.2M8 12.6v2.1M5.5 14.7h5"/>',
  pin: '<path d="M9.8 2.3l3.9 3.9-1.4 1.4-1.1-.4-2.5 2.5.4 2.1-1.3 1.3-2.3-2.3-3 3-.9-.9 3-3-2.3-2.3 1.3-1.3 2.1.4 2.5-2.5-.4-1.1z"/>',
  snapLeft: '<rect x="1.8" y="2.5" width="12.4" height="11" rx="1.6"/><path d="M8 2.5v11"/><rect x="3.2" y="4" width="3.4" height="8" rx=".6" fill="currentColor" stroke="none"/>',
  snapRight: '<rect x="1.8" y="2.5" width="12.4" height="11" rx="1.6"/><path d="M8 2.5v11"/><rect x="9.4" y="4" width="3.4" height="8" rx=".6" fill="currentColor" stroke="none"/>',
  maximize: '<rect x="2.5" y="2.5" width="11" height="11" rx="1.5"/>',
  copy: '<rect x="5.5" y="5.5" width="8" height="8.5" rx="1.4"/><path d="M3.5 10.5H3a1.2 1.2 0 0 1-1.2-1.2V3A1.2 1.2 0 0 1 3 1.8h6.3A1.2 1.2 0 0 1 10.5 3v.6"/>',
  check: '<path d="M3 8.5l3.2 3.2L13 4.8"/>',
  play: '<path d="M4.5 3l8.5 5-8.5 5z" fill="currentColor" stroke="none"/>',
  pause: '<rect x="4" y="3" width="2.8" height="10" rx=".7" fill="currentColor" stroke="none"/><rect x="9.2" y="3" width="2.8" height="10" rx=".7" fill="currentColor" stroke="none"/>',
  download: '<path d="M8 2.2v8.2M4.8 7.5L8 10.7l3.2-3.2M2.5 13.5h11"/>',
  moon: '<path d="M12.8 9.8A5.4 5.4 0 0 1 6.2 3.2a5.6 5.6 0 1 0 6.6 6.6z"/>',
  sun: '<circle cx="8" cy="8" r="3"/><path d="M8 1.5v1.6M8 12.9v1.6M1.5 8h1.6M12.9 8h1.6M3.4 3.4l1.1 1.1M11.5 11.5l1.1 1.1M12.6 3.4l-1.1 1.1M4.5 11.5l-1.1 1.1"/>',
  reset: '<path d="M3 8a5 5 0 1 1 1.4 3.5"/><path d="M3 4.2V8h3.8"/>',
  spark: '<path d="M8 1.8l1.4 4.1 4.1 1.4-4.1 1.4L8 12.8l-1.4-4.1-4.1-1.4 4.1-1.4z"/>',
  text: '<path d="M3 4h10M8 4v9M5.5 13h5"/>',
  lens: '<circle cx="7" cy="7" r="4.5"/><path d="M10.4 10.4l3.4 3.4"/>',
  island: '<rect x="2" y="5" width="12" height="6" rx="3"/><circle cx="5.2" cy="8" r="1.2" fill="currentColor" stroke="none"/>',
  clock: '<circle cx="8" cy="8" r="6"/><path d="M8 4.6V8l2.5 1.5"/>',
  heart: '<path d="M8 13.4s-5.2-3.2-5.2-6.8A3 3 0 0 1 8 4.7a3 3 0 0 1 5.2 1.9c0 3.6-5.2 6.8-5.2 6.8z"/>',
  home: '<path d="M2.5 7.5L8 2.5l5.5 5V13.5h-4v-3.8h-3v3.8h-4z"/>',
  eyeOff: '<path d="M2 2l12 12"/><path d="M6.4 6.4A2.5 2.5 0 0 0 9.6 9.6"/><path d="M2.2 8s2.2-4 5.8-4c1.2 0 2.3.4 3.2 1M13.8 8s-1.2 2.2-3.2 3.3"/>',
  bellOff: '<path d="M2 2l12 12"/><path d="M5.5 5.5A3.8 3.8 0 0 1 11.8 8v2.5l1.2 1.2H3l1.2-1.2V8"/><path d="M6.7 13.5a1.5 1.5 0 0 0 2.6 0"/>',
  note: '<rect x="3" y="2" width="10" height="12" rx="1.4"/><path d="M5.5 5.5h5M5.5 8.2h5M5.5 10.9h3"/>',
  code: '<path d="M5.4 4.5L2 8l3.4 3.5M10.6 4.5L14 8l-3.4 3.5M9.1 3.2l-2.2 9.6"/>',
  music: '<path d="M6 12.2V4l7-1.4v8.2"/><circle cx="4.5" cy="12.2" r="1.7"/><circle cx="11.5" cy="10.8" r="1.7"/>',
  history: '<path d="M3 8a5 5 0 1 0 1.4-3.5L3 6"/><path d="M3 3v3h3M8 5.2V8l2 1.2"/>',
  chevronRight: '<path d="M6 3.5L10.5 8 6 12.5"/>',
  close: '<path d="M4 4l8 8M12 4l-8 8"/>'
};

export function svgIcon(name, cls = 'tm-ico') {
  const path = ICON_PATHS[name] || ICON_PATHS.spark;
  return `<svg class="${cls}" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${path}</svg>`;
}
