function sanitizeFileName(name: string, ext: string): string {
  const map: Record<string, string> = {
    ç: 'c', Ç: 'c', ğ: 'g', Ğ: 'g', ı: 'i', İ: 'i',
    ö: 'o', Ö: 'o', ş: 's', Ş: 's', ü: 'u', Ü: 'u',
  };
  const ascii = name
    .split('')
    .map((ch) => map[ch] ?? ch)
    .join('')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return `${ascii || 'rovio_video'}.${ext}`;
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(reader.error ?? new Error('Base64 conversion failed'));
    reader.readAsDataURL(blob);
  });
}

function isCapacitorNative(): boolean {
  if (typeof window === 'undefined') return false;
  const cap = (window as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor;
  return Boolean(cap?.isNativePlatform?.());
}

export async function saveAndShareVideo(
  blob: Blob,
  tripName: string,
  ext: string
): Promise<'native' | 'web'> {
  const safeExt = ext || (blob.type.includes('mp4') ? 'mp4' : 'webm');
  const fileName = sanitizeFileName(tripName, safeExt);

  if (isCapacitorNative()) {
    const [{ Directory, Filesystem }, { Share }] = await Promise.all([
      import('@capacitor/filesystem'),
      import('@capacitor/share'),
    ]);

    const base64Data = await blobToBase64(blob);

    // Save into cache for immediate native Share / Save sheet (works on all Android versions)
    const cached = await Filesystem.writeFile({
      path: fileName,
      data: base64Data,
      directory: Directory.Cache,
      recursive: true,
    });

    // Best-effort persistent copy inside Documents/ROVIO/
    try {
      await Filesystem.writeFile({
        path: `ROVIO/${fileName}`,
        data: base64Data,
        directory: Directory.Documents,
        recursive: true,
      });
    } catch {
      // Ignore if Documents directory is restricted on this device
    }

    await Share.share({
      title: tripName,
      url: cached.uri,
      dialogTitle: tripName,
    });

    return 'native';
  }

  // Standard web browser download (append to body for cross-browser mobile compatibility)
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  window.setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 1500);
  return 'web';
}
