export function medianFilter(imageData: ImageData, kernelSize: number = 3): ImageData {
  const { data, width, height } = imageData;
  const output = new ImageData(new Uint8ClampedArray(data), width, height);
  const halfKernel = Math.floor(kernelSize / 2);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const rValues: number[] = [];
      const gValues: number[] = [];
      const bValues: number[] = [];

      for (let ky = -halfKernel; ky <= halfKernel; ky++) {
        for (let kx = -halfKernel; kx <= halfKernel; kx++) {
          const px = Math.max(0, Math.min(width - 1, x + kx));
          const py = Math.max(0, Math.min(height - 1, y + ky));
          const idx = (py * width + px) * 4;
          
          rValues.push(data[idx]);
          gValues.push(data[idx + 1]);
          bValues.push(data[idx + 2]);
        }
      }

      rValues.sort((a, b) => a - b);
      gValues.sort((a, b) => a - b);
      bValues.sort((a, b) => a - b);

      const midIdx = Math.floor(rValues.length / 2);
      const outIdx = (y * width + x) * 4;

      output.data[outIdx] = rValues[midIdx];
      output.data[outIdx + 1] = gValues[midIdx];
      output.data[outIdx + 2] = bValues[midIdx];
      output.data[outIdx + 3] = data[outIdx + 3];
    }
  }

  return output;
}

export function sharpen(imageData: ImageData, intensity: number): ImageData {
  const { data, width, height } = imageData;
  const output = new ImageData(new Uint8ClampedArray(data), width, height);
  
  const laplacian = [0, -1, 0, -1, 4, -1, 0, -1, 0];
  const factor = intensity / 100;

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      let r = 0, g = 0, b = 0;
      let idx = 0;

      for (let ky = -1; ky <= 1; ky++) {
        for (let kx = -1; kx <= 1; kx++) {
          const px = x + kx;
          const py = y + ky;
          const pidx = (py * width + px) * 4;
          
          r += data[pidx] * laplacian[idx];
          g += data[pidx + 1] * laplacian[idx];
          b += data[pidx + 2] * laplacian[idx];
          idx++;
        }
      }

      const outIdx = (y * width + x) * 4;
      output.data[outIdx] = Math.max(0, Math.min(255, data[outIdx] + r * factor));
      output.data[outIdx + 1] = Math.max(0, Math.min(255, data[outIdx + 1] + g * factor));
      output.data[outIdx + 2] = Math.max(0, Math.min(255, data[outIdx + 2] + b * factor));
    }
  }

  return output;
}

export function contrastStretch(imageData: ImageData, intensity: number): ImageData {
  const { data, width, height } = imageData;
  const output = new ImageData(new Uint8ClampedArray(data), width, height);
  
  const factor = intensity / 50;

  for (let i = 0; i < data.length; i += 4) {
    for (let c = 0; c < 3; c++) {
      let value = data[i + c];
      value = (value / 255 - 0.5) * factor + 0.5;
      output.data[i + c] = Math.max(0, Math.min(255, value * 255));
    }
  }

  return output;
}

export function vintageTone(imageData: ImageData, intensity: number): ImageData {
  const { data, width, height } = imageData;
  const output = new ImageData(new Uint8ClampedArray(data), width, height);
  const factor = intensity / 100;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    const newR = r * 0.393 + g * 0.769 + b * 0.189;
    const newG = r * 0.349 + g * 0.686 + b * 0.168;
    const newB = r * 0.272 + g * 0.534 + b * 0.131;

    output.data[i] = Math.max(0, Math.min(255, r + (newR - r) * factor));
    output.data[i + 1] = Math.max(0, Math.min(255, g + (newG - g) * factor));
    output.data[i + 2] = Math.max(0, Math.min(255, b + (newB - b) * factor));
  }

  return output;
}

export function brightnessAdjust(imageData: ImageData, value: number): ImageData {
  const { data, width, height } = imageData;
  const output = new ImageData(new Uint8ClampedArray(data), width, height);
  const factor = value / 100 * 255;

  for (let i = 0; i < data.length; i += 4) {
    for (let c = 0; c < 3; c++) {
      output.data[i + c] = Math.max(0, Math.min(255, data[i + c] + factor));
    }
  }

  return output;
}

export function saturationAdjust(imageData: ImageData, value: number): ImageData {
  const { data, width, height } = imageData;
  const output = new ImageData(new Uint8ClampedArray(data), width, height);
  const factor = 1 + value / 100;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    const gray = 0.299 * r + 0.587 * g + 0.114 * b;

    output.data[i] = Math.max(0, Math.min(255, gray + (r - gray) * factor));
    output.data[i + 1] = Math.max(0, Math.min(255, gray + (g - gray) * factor));
    output.data[i + 2] = Math.max(0, Math.min(255, gray + (b - gray) * factor));
  }

  return output;
}

export function hueAdjust(imageData: ImageData, value: number): ImageData {
  const { data, width, height } = imageData;
  const output = new ImageData(new Uint8ClampedArray(data), width, height);
  const hueShift = value / 180 * Math.PI;

  for (let i = 0; i < data.length; i += 4) {
    let r = data[i] / 255;
    let g = data[i + 1] / 255;
    let b = data[i + 2] / 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h, s, l = (max + min) / 2;

    if (max === min) {
      h = s = 0;
    } else {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      
      switch (max) {
        case r: h = (g - b) / d + (g < b ? 6 : 0); break;
        case g: h = (b - r) / d + 2; break;
        case b: h = (r - g) / d + 4; break;
        default: h = 0;
      }
      h /= 6;
    }

    h = (h + hueShift / (2 * Math.PI)) % 1;
    if (h < 0) h += 1;

    const c = (1 - Math.abs(2 * l - 1)) * s;
    const x = c * (1 - Math.abs((h * 6) % 2 - 1));
    const m = l - c / 2;

    let r2, g2, b2;
    if (h < 1/6) { r2 = c; g2 = x; b2 = 0; }
    else if (h < 2/6) { r2 = x; g2 = c; b2 = 0; }
    else if (h < 3/6) { r2 = 0; g2 = c; b2 = x; }
    else if (h < 4/6) { r2 = 0; g2 = x; b2 = c; }
    else if (h < 5/6) { r2 = x; g2 = 0; b2 = c; }
    else { r2 = c; g2 = 0; b2 = x; }

    output.data[i] = Math.round((r2 + m) * 255);
    output.data[i + 1] = Math.round((g2 + m) * 255);
    output.data[i + 2] = Math.round((b2 + m) * 255);
  }

  return output;
}

export function cloneStamp(
  imageData: ImageData,
  targetX: number,
  targetY: number,
  sourceX: number,
  sourceY: number,
  brushSize: number
): ImageData {
  const { data, width, height } = imageData;
  const output = new ImageData(new Uint8ClampedArray(data), width, height);
  const radius = brushSize / 2;

  for (let dy = -radius; dy <= radius; dy++) {
    for (let dx = -radius; dx <= radius; dx++) {
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > radius) continue;

      const tx = Math.round(targetX + dx);
      const ty = Math.round(targetY + dy);
      const sx = Math.round(sourceX + dx);
      const sy = Math.round(sourceY + dy);

      if (tx < 0 || tx >= width || ty < 0 || ty >= height) continue;
      if (sx < 0 || sx >= width || sy < 0 || sy >= height) continue;

      const tIdx = (ty * width + tx) * 4;
      const sIdx = (sy * width + sx) * 4;

      for (let c = 0; c < 4; c++) {
        output.data[tIdx + c] = data[sIdx + c];
      }
    }
  }

  return output;
}
