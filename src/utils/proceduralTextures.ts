import * as THREE from 'three';

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface WoodTextureSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
}

export interface UpholsteryTextureSet {
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

export interface TravertineTextureSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
}

export function createWoodTextureSet(baseHex: string, grainHex: string, seed = 42): WoodTextureSet {
  const width = 512;
  const height = 512;
  const rand = mulberry32(seed);

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = width;
  colorCanvas.height = height;
  const ctx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bCtx = bumpCanvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, width, height);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, width, height);

  // Subtle longitudinal wood grain fibers & cathedral waves
  for (let i = 0; i < 240; i++) {
    const xBase = rand() * width;
    const thickness = 0.7 + rand() * 2.4;
    const waveAmp = 4 + rand() * 14;
    const waveFreq = 0.008 + rand() * 0.014;
    const phase = rand() * Math.PI * 2;
    const alpha = 0.14 + rand() * 0.34;

    ctx.beginPath();
    bCtx.beginPath();
    for (let y = 0; y <= height; y += 8) {
      const dx = Math.sin(y * waveFreq + phase) * waveAmp + Math.sin(y * 0.035 + i) * 2;
      if (y === 0) {
        ctx.moveTo(xBase + dx, y);
        bCtx.moveTo(xBase + dx, y);
      } else {
        ctx.lineTo(xBase + dx, y);
        bCtx.lineTo(xBase + dx, y);
      }
    }
    ctx.strokeStyle = grainHex;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = thickness;
    ctx.stroke();

    bCtx.strokeStyle = rand() > 0.5 ? '#666666' : '#959595';
    bCtx.globalAlpha = 0.25;
    bCtx.lineWidth = thickness * 0.8;
    bCtx.stroke();
  }

  // Fine wood pores
  ctx.globalAlpha = 0.14;
  bCtx.globalAlpha = 0.35;
  for (let i = 0; i < 1600; i++) {
    const px = rand() * width;
    const py = rand() * height;
    const len = 4 + rand() * 16;
    ctx.fillStyle = grainHex;
    ctx.fillRect(px, py, 1, len);
    bCtx.fillStyle = '#525252';
    bCtx.fillRect(px, py, 1, len);
  }
  ctx.globalAlpha = 1;
  bCtx.globalAlpha = 1;

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 2);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 2);

  return { map, bumpMap };
}

export function createUpholsteryTextureSet(
  kind: 'leather' | 'boucle' | 'velvet' | 'linen'
): UpholsteryTextureSet {
  const size = 256;
  const rand = mulberry32(
    kind === 'leather' ? 101 : kind === 'boucle' ? 202 : kind === 'velvet' ? 303 : 404
  );

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#dcdcdc';
  rCtx.fillRect(0, 0, size, size);

  if (kind === 'leather') {
    // Organic pebbled full-grain hide
    for (let i = 0; i < 4200; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const rad = 1.2 + rand() * 2.2;
      const shade = Math.floor(110 + rand() * 50);
      bCtx.fillStyle = `rgb(${shade},${shade},${shade})`;
      bCtx.beginPath();
      bCtx.arc(x, y, rad, 0, Math.PI * 2);
      bCtx.fill();

      const rShade = Math.floor(155 + rand() * 55);
      rCtx.fillStyle = `rgb(${rShade},${rShade},${rShade})`;
      rCtx.fillRect(x, y, 2, 2);
    }
  } else if (kind === 'boucle') {
    // Rich looped nubby boucle wool texture
    for (let i = 0; i < 5200; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 1.4 + rand() * 2.8;
      const shade = Math.floor(85 + rand() * 145);
      bCtx.strokeStyle = `rgb(${shade},${shade},${shade})`;
      bCtx.lineWidth = 1.1;
      bCtx.beginPath();
      bCtx.arc(x, y, r, 0, Math.PI * 1.6);
      bCtx.stroke();

      rCtx.fillStyle = rand() > 0.5 ? '#f0f0f0' : '#d2d2d2';
      rCtx.fillRect(x, y, 2, 2);
    }
  } else if (kind === 'velvet') {
    // Soft micro-directional plush pile
    for (let i = 0; i < 6500; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const shade = Math.floor(112 + rand() * 34);
      bCtx.fillStyle = `rgb(${shade},${shade},${shade})`;
      bCtx.fillRect(x, y, 1.5, 3);

      const rShade = Math.floor(170 + rand() * 60);
      rCtx.fillStyle = `rgb(${rShade},${rShade},${rShade})`;
      rCtx.fillRect(x, y, 3, 2);
    }
  } else {
    // Crisp Belgian linen crosshatch weave
    for (let y = 0; y < size; y += 4) {
      const shade = Math.floor(110 + rand() * 35);
      bCtx.fillStyle = `rgb(${shade},${shade},${shade})`;
      bCtx.fillRect(0, y, size, 2);
    }
    for (let x = 0; x < size; x += 4) {
      const shade = Math.floor(115 + rand() * 40);
      bCtx.globalAlpha = 0.55;
      bCtx.fillStyle = `rgb(${shade},${shade},${shade})`;
      bCtx.fillRect(x, 0, 2, size);
    }
    bCtx.globalAlpha = 1;
    for (let i = 0; i < 1200; i++) {
      const x = rand() * size;
      const y = rand() * size;
      rCtx.fillStyle = rand() > 0.5 ? '#ececec' : '#c8c8c8';
      rCtx.fillRect(x, y, 4, 1);
    }
  }

  const repeat = kind === 'leather' ? 4 : kind === 'boucle' ? 5 : 6;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(repeat, repeat);

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(repeat, repeat);

  return { bumpMap, roughnessMap };
}

export function createTravertineTextureSet(): TravertineTextureSet {
  const width = 512;
  const height = 512;
  const rand = mulberry32(777);

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = width;
  colorCanvas.height = height;
  const ctx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bCtx = bumpCanvas.getContext('2d')!;

  ctx.fillStyle = '#ddd3be';
  ctx.fillRect(0, 0, width, height);

  bCtx.fillStyle = '#8b8b8b';
  bCtx.fillRect(0, 0, width, height);

  // Horizontal sedimentary limestone strata
  const tones = ['#e9e1cf', '#cfc1a5', '#c3b293', '#e2d9c5', '#b9a788'];
  for (let i = 0; i < 180; i++) {
    const y = rand() * height;
    const bandH = 1.5 + rand() * 9;
    ctx.fillStyle = tones[Math.floor(rand() * tones.length)];
    ctx.globalAlpha = 0.25 + rand() * 0.4;
    ctx.fillRect(0, y, width, bandH);
  }
  ctx.globalAlpha = 1;

  // Natural travertine mineral pores
  for (let i = 0; i < 650; i++) {
    const x = rand() * width;
    const y = rand() * height;
    const w = 3 + rand() * 14;
    const h = 0.8 + rand() * 2.2;
    ctx.fillStyle = '#a49276';
    ctx.globalAlpha = 0.35;
    ctx.fillRect(x, y, w, h);

    bCtx.fillStyle = '#4f4f4f';
    bCtx.globalAlpha = 0.55;
    bCtx.fillRect(x, y, w, h);
  }
  ctx.globalAlpha = 1;
  bCtx.globalAlpha = 1;

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 2);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 2);

  return { map, bumpMap };
}

export function createBrushedMetalBump(): THREE.CanvasTexture {
  const size = 256;
  const rand = mulberry32(909);
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 900; i++) {
    const y = rand() * size;
    const shade = Math.floor(110 + rand() * 38);
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.fillRect(0, y, size, 1);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  return tex;
}
