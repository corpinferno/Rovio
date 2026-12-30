export function resizeImageFileToDataUrl(
  file: File,
  photoQuality: 'high' | 'balanced' | 'compact' = 'balanced'
): Promise<string> {
  const MAX_DIMENSION = {
    high: 1400,
    balanced: 960,
    compact: 640,
  };
  const QUALITY_LEVEL = {
    high: 0.88,
    balanced: 0.78,
    compact: 0.65,
  };

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = MAX_DIMENSION[photoQuality];
        let w = img.naturalWidth;
        let h = img.naturalHeight;
        if (w > maxDim || h > maxDim) {
          const ratio = Math.min(maxDim / w, maxDim / h);
          w = Math.round(w * ratio);
          h = Math.round(h * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas context unavailable'));
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', QUALITY_LEVEL[photoQuality]));
      };
      img.onerror = () => reject(new Error('Görsel okunamadı'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Dosya okunamadı'));
    reader.readAsDataURL(file);
  });
}
