const MAX_INPUT_BYTES = 20 * 1024 * 1024;
const MAX_DATA_URL_LENGTH = 600_000;
const MAX_OUTPUT_BYTES = 430_000;
const MAX_EDGE = 1800;

export function isStoredImage(value) {
  return typeof value === 'string'
    && value.length <= MAX_DATA_URL_LENGTH
    && /^data:image\/webp;base64,[A-Za-z0-9+/=]+$/.test(value);
}

export async function compressImageFile(file) {
  if (!file || !file.type.startsWith('image/')) throw new Error('একটি ছবি বাছুন।');
  if (file.size > MAX_INPUT_BYTES) throw new Error('ছবিটি ২০ MB-এর মধ্যে রাখুন।');

  const bitmap = await createImageBitmap(file);
  try {
    if (bitmap.width * bitmap.height > 80_000_000) throw new Error('ছবিটির dimension খুব বড়; ছোট করে export করা কপি বাছুন।');
    const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
    let width = Math.max(1, Math.round(bitmap.width * scale));
    let height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    if (!context) throw new Error('ছবি প্রস্তুত করা যাচ্ছে না।');

    for (let attempt = 0; attempt < 14; attempt += 1) {
      canvas.width = width;
      canvas.height = height;
      context.clearRect(0, 0, width, height);
      context.drawImage(bitmap, 0, 0, width, height);
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', Math.max(0.42, 0.88 - attempt * 0.055)));
      if (!blob || blob.type !== 'image/webp') throw new Error('এই browser-এ WebP image তৈরি করা যাচ্ছে না।');
      if (blob.size <= MAX_OUTPUT_BYTES) {
        const dataUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = () => reject(new Error('ছবি পড়া যায়নি।'));
          reader.readAsDataURL(blob);
        });
        if (isStoredImage(dataUrl)) return dataUrl;
      }
      width = Math.max(1, Math.round(width * 0.86));
      height = Math.max(1, Math.round(height * 0.86));
    }
  } finally {
    bitmap.close?.();
  }
  throw new Error('ছবিটি আরও ছোট করে দিন; upload-এর জন্য কম size-এর ছবি প্রয়োজন।');
}

export function showImagePreview(container, image, dataUrl) {
  if (!container || !image) return;
  image.src = dataUrl || '';
  container.hidden = !dataUrl;
}
