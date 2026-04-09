import sharp from "sharp";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const publicDir = path.join(root, "public");

const SPIRIT_SOURCE = path.join(publicDir, "spirit.png");
const LOGO_SOURCE = path.join(publicDir, "logo.png");
const TOP_PANEL = { left: 0, top: 0, width: 1024, height: 768 };

function clamp01(value) {
  return Math.max(0, Math.min(1, value));
}

function smoothstep(edge0, edge1, value) {
  const t = clamp01((value - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function ellipseWeight(nx, ny, cx, cy, rx, ry) {
  const dx = (nx - cx) / rx;
  const dy = (ny - cy) / ry;
  const distance = Math.sqrt(dx * dx + dy * dy);
  return clamp01(1 - distance);
}

function robeWeight(nx, ny) {
  if (ny < 0.34 || ny > 1.02) return 0;
  const width = 0.06 + (ny - 0.34) * 0.34;
  const distance = Math.abs(nx - 0.52) / width;
  return clamp01(1 - distance);
}

async function createSpiritAssets() {
  const crop = sharp(SPIRIT_SOURCE).extract(TOP_PANEL);
  const {
    data,
    info: { width, height },
  } = await crop.clone().ensureAlpha().raw().toBuffer({ resolveWithObject: true });

  const glow = Buffer.alloc(width * height * 4);
  const glowAlpha = Buffer.alloc(width * height);
  const bodySeed = Buffer.alloc(width * height);

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const pixel = (y * width + x) * 4;
      const index = y * width + x;

      const r = data[pixel];
      const g = data[pixel + 1];
      const b = data[pixel + 2];

      const nx = x / (width - 1);
      const ny = y / (height - 1);
      const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const saturation = max - min;
      const warm =
        Math.max(0, r - g * 0.72) +
        Math.max(0, g - b * 0.78) +
        Math.max(0, r - b - 16) * 0.9;

      const coreFocus = ellipseWeight(nx, ny, 0.52, 0.52, 0.22, 0.39);
      const headFocus = ellipseWeight(nx, ny, 0.52, 0.25, 0.14, 0.14);
      const leftSweep = ellipseWeight(nx, ny, 0.31, 0.55, 0.2, 0.18);
      const rightHand = ellipseWeight(nx, ny, 0.69, 0.45, 0.14, 0.14);
      const bottomTrail = ellipseWeight(nx, ny, 0.53, 0.88, 0.18, 0.18);
      const antlers = ellipseWeight(nx, ny, 0.52, 0.12, 0.2, 0.12);
      const rightSleeve = ellipseWeight(nx, ny, 0.61, 0.58, 0.16, 0.2);
      const torso = ellipseWeight(nx, ny, 0.52, 0.56, 0.16, 0.28);
      const broadMask = Math.max(
        ellipseWeight(nx, ny, 0.52, 0.54, 0.27, 0.46),
        ellipseWeight(nx, ny, 0.34, 0.56, 0.21, 0.2),
        ellipseWeight(nx, ny, 0.69, 0.48, 0.18, 0.18),
        ellipseWeight(nx, ny, 0.52, 0.88, 0.2, 0.22),
        ellipseWeight(nx, ny, 0.52, 0.14, 0.22, 0.14)
      );
      const focus = Math.max(
        coreFocus,
        headFocus,
        leftSweep,
        rightHand,
        bottomTrail,
        antlers,
        rightSleeve,
        torso
      );

      const goldness =
        smoothstep(22, 165, warm) *
        smoothstep(24, 220, luma) *
        smoothstep(6, 92, saturation);
      const sparkle = clamp01(
        goldness * (0.2 + focus * 1.18) * (0.72 + broadMask * 0.28)
      );

      const alpha = Math.round(clamp01(sparkle) * 255);
      glow[pixel] = Math.min(255, Math.round(r * 1.08));
      glow[pixel + 1] = Math.min(255, Math.round(g * 1.06));
      glow[pixel + 2] = Math.min(255, Math.round(b * 1.02));
      glow[pixel + 3] = alpha;
      glowAlpha[index] = alpha;

      const robe = robeWeight(nx, ny) * smoothstep(0.28, 1, ny);
      const body = Math.max(broadMask * 0.5, focus * 0.46, robe * 0.92) * (0.22 + sparkle * 0.95);
      bodySeed[index] = Math.round(clamp01(body) * 255);
    }
  }

  const glowImage = sharp(glow, {
    raw: { width, height, channels: 4 },
  });

  await glowImage.png().toFile(path.join(publicDir, "spirit-character.png"));

  const blurredBody = await sharp(bodySeed, {
    raw: { width, height, channels: 1 },
  })
    .blur(24)
    .linear(1.92, -30)
    .raw()
    .toBuffer();

  const blurredGlow = await sharp(glowAlpha, {
    raw: { width, height, channels: 1 },
  })
    .blur(10)
    .linear(1.5, -8)
    .raw()
    .toBuffer();

  const cutout = Buffer.alloc(width * height * 4);

  const body = Buffer.alloc(width * height * 4);
  for (let i = 0; i < width * height; i += 1) {
    const offset = i * 4;
    const x = i % width;
    const y = Math.floor(i / width);
    const nx = x / (width - 1);
    const ny = y / (height - 1);

    const r = data[offset];
    const g = data[offset + 1];
    const b = data[offset + 2];
    const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;

    const broadMask = Math.max(
      ellipseWeight(nx, ny, 0.52, 0.54, 0.28, 0.47),
      ellipseWeight(nx, ny, 0.34, 0.56, 0.21, 0.2),
      ellipseWeight(nx, ny, 0.69, 0.48, 0.18, 0.18),
      ellipseWeight(nx, ny, 0.52, 0.88, 0.2, 0.22),
      ellipseWeight(nx, ny, 0.52, 0.14, 0.22, 0.14)
    );
    const bodyPresence = clamp01(blurredBody[i] / 255) * broadMask;
    const glowPresence = clamp01(blurredGlow[i] / 255);
    const cutoutAlpha = clamp01(glowPresence * 1.05 + bodyPresence * 0.86);
    const shadowStrength = clamp01(bodyPresence * (1 - glowPresence * 0.78));
    const sourceStrength = clamp01(glowPresence * 1.22 + luma / 255 * 0.18);

    const darkR = lerp(8, 20, bodyPresence * 0.35);
    const darkG = lerp(7, 14, bodyPresence * 0.35);
    const darkB = lerp(4, 8, bodyPresence * 0.3);

    cutout[offset] = Math.round(lerp(darkR, Math.min(255, r * 1.06), sourceStrength));
    cutout[offset + 1] = Math.round(lerp(darkG, Math.min(255, g * 1.04), sourceStrength));
    cutout[offset + 2] = Math.round(lerp(darkB, Math.min(255, b * 1.02), sourceStrength * 0.96));
    cutout[offset + 3] = Math.round(cutoutAlpha * 255);

    const shadowAlpha = Math.round(clamp01(shadowStrength) * 255);
    body[offset] = 7;
    body[offset + 1] = 8;
    body[offset + 2] = 5;
    body[offset + 3] = Math.round(shadowAlpha * 0.72);
  }

  await sharp(cutout, {
    raw: { width, height, channels: 4 },
  })
    .png()
    .toFile(path.join(publicDir, "spirit-cutout.png"));

  await sharp(body, {
    raw: { width, height, channels: 4 },
  })
    .png()
    .toFile(path.join(publicDir, "spirit-body.png"));

  await crop
    .clone()
    .resize(1920, 1080, { fit: "cover", position: "centre" })
    .blur(22)
    .modulate({ brightness: 0.42, saturation: 0.82 })
    .png()
    .toFile(path.join(publicDir, "spirit-background.png"));
}

async function createTransparentLogo() {
  const {
    data,
    info: { width, height },
  } = await sharp(LOGO_SOURCE)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const output = Buffer.alloc(width * height * 4);

  for (let i = 0; i < width * height; i += 1) {
    const offset = i * 4;
    const r = data[offset];
    const g = data[offset + 1];
    const b = data[offset + 2];
    const sourceAlpha = data[offset + 3] / 255;

    const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const saturation = max - min;
    const warm = Math.max(0, r - b) + Math.max(0, g - b) * 0.8;

    const metallic =
      smoothstep(36, 132, warm) * 0.88 +
      smoothstep(20, 84, saturation) * smoothstep(72, 220, luma) * 0.42;
    const alpha = clamp01(metallic) * sourceAlpha;

    output[offset] = Math.min(255, Math.round(r * 1.08));
    output[offset + 1] = Math.min(255, Math.round(g * 1.05));
    output[offset + 2] = Math.min(255, Math.round(b * 1.02));
    output[offset + 3] = Math.round(alpha * 255);
  }

  await sharp(output, {
    raw: { width, height, channels: 4 },
  })
    .trim()
    .png()
    .toFile(path.join(publicDir, "logo-transparent.png"));
}

await createSpiritAssets();
await createTransparentLogo();
