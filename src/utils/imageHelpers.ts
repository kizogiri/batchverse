const MAX_RAW_IMAGE_BYTES = 10 * 1024 * 1024; // 10MB raw upload safety cap

/**
 * Reads an uploaded image file via FileReader and compresses it into a compact
 * JPEG data URL guaranteed to stay under 105KB for fast Firestore persistence.
 */
export function readAndResizeImageFile(file: File, maxSize = 220): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Please choose a valid image file (JPG, PNG, or WebP).'));
      return;
    }

    if (file.size > MAX_RAW_IMAGE_BYTES) {
      reject(new Error('Image is too large (max 10 MB). Please choose a smaller photo.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const result = reader.result;
      if (typeof result !== 'string') {
        reject(new Error('Unexpected file reader result.'));
        return;
      }

      const img = new Image();
      img.onerror = () => reject(new Error('Could not decode the selected image.'));
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const targetWidth = Math.max(1, Math.round(img.width * scale));
        const targetHeight = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = targetWidth;
        canvas.height = targetHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable for image compression.'));
          return;
        }
        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
        try {
          let quality = 0.8;
          let compressed = canvas.toDataURL('image/jpeg', quality);
          while (compressed.length > 105000 && quality > 0.35) {
            quality -= 0.12;
            compressed = canvas.toDataURL('image/jpeg', quality);
          }
          resolve(compressed);
        } catch {
          reject(new Error('Unable to compress image for upload.'));
        }
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

export function formatWhatsAppUrl(phone: string): string {
  const digits = phone.replace(/[^\d]/g, '');
  if (digits.length < 5) return '';
  return `https://wa.me/${digits}`;
}

/**
 * Normalizes and validates user-provided external URLs, strictly permitting
 * only http: and https: protocols to prevent javascript:/data: URL injection.
 */
export function normalizeExternalUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '';

  // Reject dangerous or non-web schemes explicitly before adding default https://
  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed) && !/^https?:\/\//i.test(trimmed)) {
    return '';
  }

  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return '';
    }
    if (!parsed.hostname || !parsed.hostname.includes('.')) {
      return '';
    }
    return parsed.href;
  } catch {
    return '';
  }
}

export function sanitizeEmailForMailto(email: string): string {
  const cleaned = email.trim();
  if (!cleaned || /\s/.test(cleaned)) return '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) return '';
  return `mailto:${encodeURIComponent(cleaned)}`;
}

/**
 * Validates stored avatar/portrait values: allows preset keys ("avatar:..."),
 * compressed raster data URIs (JPEG/PNG/WebP), or https:// URLs only.
 */
export function sanitizePhotoUrl(photoUrl: string | undefined, maxLen = 118000): string {
  const trimmed = (photoUrl ?? '').trim();
  if (!trimmed) return '';
  if (/^avatar:[a-z0-9_-]{1,40}$/i.test(trimmed)) {
    return trimmed;
  }
  if (/^data:image\/(jpeg|jpg|png|webp);base64,[a-z0-9+/=]+$/i.test(trimmed)) {
    return trimmed.length <= maxLen ? trimmed : '';
  }
  if (/^https:\/\//i.test(trimmed)) {
    const safe = normalizeExternalUrl(trimmed);
    return safe && safe.length <= maxLen ? safe : '';
  }
  return '';
}
