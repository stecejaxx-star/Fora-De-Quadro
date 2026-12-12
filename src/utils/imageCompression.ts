import { computeTargetDimensions } from './productionLogic';

export interface CompressOptions {
  maxWidth: number;
  maxHeight: number;
  initialQuality?: number;
  minQuality?: number;
  maxBase64Bytes?: number;
  outputType?: 'image/jpeg' | 'image/webp' | 'image/png';
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Falha ao ler o arquivo de imagem.'));
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Arquivo de imagem inválido ou corrompido.'));
    img.src = src;
  });
}

/**
 * Compresses an uploaded image file via Canvas while respecting Firestore document byte budgets
 * (< 700 KB default target, preserving high clarity for certificates).
 */
export async function compressImageFile(
  file: File,
  options: CompressOptions
): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Por favor, selecione apenas arquivos de imagem (PNG, JPG ou WebP).');
  }

  const rawDataUrl = await readFileAsDataUrl(file);
  return compressDataUrl(rawDataUrl, options);
}

export async function compressDataUrl(
  dataUrl: string,
  options: CompressOptions
): Promise<string> {
  if (!dataUrl || dataUrl.startsWith('http')) return dataUrl;

  const {
    maxWidth,
    maxHeight,
    initialQuality = 0.86,
    minQuality = 0.45,
    maxBase64Bytes = 680_000,
  } = options;

  const img = await loadImage(dataUrl);
  let target = computeTargetDimensions(img.width, img.height, maxWidth, maxHeight);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return dataUrl;

  let quality = initialQuality;
  let result = dataUrl;

  // Attempt stepped quality reduction first, then gentle dimension scaling if still too large
  for (let attempt = 0; attempt < 6; attempt++) {
    canvas.width = target.width;
    canvas.height = target.height;
    ctx.clearRect(0, 0, target.width, target.height);
    // Fill dark/clean white backdrop only if converting transparent PNG to JPEG
    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(0, 0, target.width, target.height);
    ctx.drawImage(img, 0, 0, target.width, target.height);

    const mime = options.outputType === 'image/webp' ? 'image/webp' : 'image/jpeg';
    result = canvas.toDataURL(mime, quality);

    if (result.length <= maxBase64Bytes) {
      return result;
    }

    if (quality > minQuality + 0.08) {
      quality = Math.max(minQuality, Number((quality - 0.14).toFixed(2)));
    } else {
      target = {
        width: Math.max(120, Math.round(target.width * 0.8)),
        height: Math.max(120, Math.round(target.height * 0.8)),
      };
    }
  }

  return result;
}
