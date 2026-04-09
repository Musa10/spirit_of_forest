import * as THREE from "three";

export function makeGlowTexture(): THREE.CanvasTexture {
  const size = 96;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const gradient = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2
  );
  gradient.addColorStop(0, "rgba(255,245,214,1)");
  gradient.addColorStop(0.18, "rgba(255,223,138,0.96)");
  gradient.addColorStop(0.42, "rgba(243,173,56,0.54)");
  gradient.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

export interface PointCloudOptions {
  width: number;
  height: number;
  sampleStep?: number;
  minBrightness?: number;
  tint?: THREE.Color;
  jitterZ?: number;
  /**
   * If set, samples the edge pixels to detect a background color and drops
   * any pixel whose RGB distance to that average is below this tolerance.
   * Useful for JPEGs with opaque backgrounds where alpha can't be used.
   */
  dropBackgroundTolerance?: number;
}

function detectBackgroundColor(
  pixels: Uint8ClampedArray,
  imgW: number,
  imgH: number
): { r: number; g: number; b: number } {
  let r = 0;
  let g = 0;
  let b = 0;
  let n = 0;
  const sample = (x: number, y: number) => {
    const i = (y * imgW + x) * 4;
    r += pixels[i];
    g += pixels[i + 1];
    b += pixels[i + 2];
    n += 1;
  };
  // Sample along all four edges
  for (let x = 0; x < imgW; x += Math.max(1, Math.floor(imgW / 30))) {
    sample(x, 0);
    sample(x, imgH - 1);
  }
  for (let y = 0; y < imgH; y += Math.max(1, Math.floor(imgH / 30))) {
    sample(0, y);
    sample(imgW - 1, y);
  }
  return { r: r / n, g: g / n, b: b / n };
}

export interface PointCloudData {
  positions: Float32Array;
  colors: Float32Array;
  count: number;
}

export function buildPointCloud(
  image: HTMLImageElement,
  options: PointCloudOptions
): PointCloudData {
  const {
    width,
    height,
    sampleStep = 3,
    minBrightness = 0,
    tint,
    jitterZ = 0.14,
    dropBackgroundTolerance,
  } = options;

  const canvas = document.createElement("canvas");
  const imgW = image.naturalWidth || image.width;
  const imgH = image.naturalHeight || image.height;
  canvas.width = imgW;
  canvas.height = imgH;

  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(image, 0, 0);
  const pixels = ctx.getImageData(0, 0, imgW, imgH).data;

  const bg =
    dropBackgroundTolerance !== undefined
      ? detectBackgroundColor(pixels, imgW, imgH)
      : null;
  const bgTolSq =
    dropBackgroundTolerance !== undefined
      ? dropBackgroundTolerance * dropBackgroundTolerance
      : 0;

  const positions: number[] = [];
  const colors: number[] = [];

  for (let y = 0; y < imgH; y += sampleStep) {
    for (let x = 0; x < imgW; x += sampleStep) {
      const pixel = (y * imgW + x) * 4;
      const alpha = pixels[pixel + 3] / 255;
      if (alpha < 0.12) continue;

      const r = pixels[pixel];
      const g = pixels[pixel + 1];
      const b = pixels[pixel + 2];
      const brightness = (r + g + b) / (255 * 3);

      if (brightness < minBrightness) continue;

      if (bg) {
        const dr = r - bg.r;
        const dg = g - bg.g;
        const db = b - bg.b;
        if (dr * dr + dg * dg + db * db < bgTolSq) continue;
      }

      const keepChance = alpha * (0.28 + brightness * 0.38);
      if (Math.random() > keepChance) continue;

      const nx = x / imgW;
      const ny = y / imgH;

      positions.push(
        (nx - 0.5) * width,
        (0.5 - ny) * height,
        (brightness - 0.4) * 0.45 + (Math.random() - 0.5) * jitterZ
      );

      if (tint) {
        // Modulate the tint by the source brightness so detail is preserved
        const m = 0.55 + brightness * 0.55;
        colors.push(
          Math.min(1, tint.r * m),
          Math.min(1, tint.g * m),
          Math.min(1, tint.b * m)
        );
      } else {
        colors.push(r / 255, g / 255, b / 255);
      }
    }
  }

  return {
    positions: new Float32Array(positions),
    colors: new Float32Array(colors),
    count: positions.length / 3,
  };
}
