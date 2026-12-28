// Plugin Desktop Pet — tái dùng sprite sheet MIT 32x32 từ Desktop-Pet/assets/starter/pet_atlas.png.
import { COSMETIC_CATALOG } from '../kernel.js';

// Mỗi frame: [sx, sy, headAnchorX, headAnchorY, neckAnchorX, neckAnchorY, charmAnchorX, charmAnchorY] khớp assets/pet-manifest.json.
export const PET_ANIMATIONS = {
  idle: {
    durationMs: 250,
    frames: [[0,0,0,0,0,0,0,0],[32,0,0,0,0,0,0,0],[64,0,0,1,0,1,0,1],[96,0,0,1,0,1,0,1],[128,0,0,1,0,1,0,1],[160,0,0,0,0,0,0,0]]
  },
  walk: {
    durationMs: 100,
    frames: [[0,32,0,0,0,0,0,0],[32,32,0,1,0,1,0,1],[64,32,0,0,0,0,0,0],[96,32,0,1,0,1,0,1],[128,32,0,0,0,0,0,0],[160,32,0,1,0,1,0,1]]
  },
  sleep: {
    durationMs: 400,
    frames: [[0,64,-1,8,-2,2,-2,2],[32,64,-1,9,-2,2,-2,2],[64,64,-1,8,-2,2,-2,2],[96,64,-1,9,-2,2,-2,2]]
  },
  happy: {
    durationMs: 100,
    frames: [[0,96,0,-1,0,0,0,0],[32,96,0,-2,0,0,0,0],[64,96,0,-1,0,0,0,0],[96,96,0,0,0,0,0,0]]
  },
  eating: {
    durationMs: 120,
    frames: [[0,128,1,2,-1,1,-1,1],[32,128,1,4,-1,1,-1,1],[64,128,1,5,-1,1,-1,1],[96,128,1,3,-1,1,-1,1]]
  },
  play: {
    durationMs: 100,
    frames: [[0,160,0,1,-1,0,-1,0],[32,160,0,2,-1,0,-1,0],[64,160,0,1,-1,0,-1,0],[96,160,0,2,-1,0,-1,0]]
  },
  wave: {
    durationMs: 160,
    frames: [[0,224,0,0,0,0,0,0],[32,224,0,-1,0,0,0,0],[192,224,0,0,0,0,0,0],[224,224,0,0,0,0,0,0]]
  },
  jump: {
    durationMs: 140,
    frames: [[64,224,0,-2,0,-2,0,-2],[96,224,0,-5,0,-4,0,-4],[96,192,0,-3,0,-3,0,-3],[128,192,0,1,0,0,0,0]]
  }
};

export function renderPetSprite(ctx, atlasImg, petState, frameIndex) {
  if (!ctx) return;
  const size = 64;
  const scale = size / 32;
  ctx.clearRect(0, 0, size, size);
  ctx.imageSmoothingEnabled = false;

  const anim = PET_ANIMATIONS[petState.anim] || PET_ANIMATIONS.idle;
  const frame = anim.frames[frameIndex % anim.frames.length];
  const [sx, sy, hx, hy, nx, ny, cx, cy] = frame;
  const anchors = { head: [hx, hy], neck: [nx, ny], charm: [cx, cy] };

  if (atlasImg && atlasImg.complete && atlasImg.naturalWidth > 0) {
    ctx.save();
    if (petState.dir < 0) {
      ctx.translate(size, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(atlasImg, sx, sy, 32, 32, 0, 0, size, size);
    // Vẽ phụ kiện (khăn / mũ / bùa sao) bám đúng tọa độ anchor từ manifest.json.
    for (const slot of ['neck', 'head', 'charm']) {
      const id = petState.equipped?.[slot];
      if (!id) continue;
      const item = COSMETIC_CATALOG.find(c => c.id === id);
      if (item) {
        const [ax, ay] = anchors[slot];
        ctx.drawImage(atlasImg, item.sx, item.sy, 32, 32, ax * scale, ay * scale, size, size);
      }
    }
    ctx.restore();
    return;
  }

  // Fallback pixel gọn khi ảnh sprite chưa kịp tải xong (hoặc môi trường không có ảnh).
  ctx.fillStyle = '#f8c37c';
  ctx.fillRect(16, 18, 32, 30);
  ctx.fillRect(16, 10, 8, 10);
  ctx.fillRect(40, 10, 8, 10);
  ctx.fillStyle = '#1b1f27';
  ctx.fillRect(24, 28, 4, 6);
  ctx.fillRect(36, 28, 4, 6);
  ctx.fillStyle = '#f28b82';
  ctx.fillRect(30, 36, 4, 3);
}

export const desktopPetPlugin = {
  id: 'desktop-pet',
  manifest: {
    name: 'Desktop Pet',
    version: '0.2.0',
    summary: 'Pixel companion patrolling the taskbar and cozy interactive SVG Mini Room.'
  },
  init(kernel) {
    let moodResetTimer = null;

    function scheduleMoodReturn(delayMs = 2400) {
      if (moodResetTimer) clearTimeout(moodResetTimer);
      moodResetTimer = setTimeout(() => {
        moodResetTimer = null;
        const s = kernel.getState();
        if (s.pet.anim === 'happy' || s.pet.anim === 'eating' || s.pet.anim === 'jump') {
          kernel.setPetPosition(s.pet.x, s.pet.dir, 'idle');
        }
      }, delayMs);
    }

    const unsubs = [
      kernel.on('pet:interact', () => scheduleMoodReturn(2200)),
      kernel.on('focus:complete', () => scheduleMoodReturn(3200)),
      kernel.on('pet:cosmetic', () => scheduleMoodReturn(1800))
    ];

    function dispose() {
      if (moodResetTimer) clearTimeout(moodResetTimer);
      for (const fn of unsubs) fn();
    }

    return { dispose };
  }
};
