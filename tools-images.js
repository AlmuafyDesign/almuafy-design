const MAX_SIDE = 4096;
const MAX_FILES = 20;

function dimension(value, fallback, name) {
  const n = Math.round(Number(value) || fallback);
  if (!Number.isFinite(n) || n < 1 || n > MAX_SIDE) throw new Error(`${name} 1–${MAX_SIDE}px-এর মধ্যে দিন।`);
  return n;
}

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => { URL.revokeObjectURL(url); resolve(image); };
    image.onerror = () => { URL.revokeObjectURL(url); reject(new Error('ছবিটি খোলা যায়নি। JPG, PNG বা WebP বেছে নিন।')); };
    image.src = url;
  });
}

function cropRect(image, x, y, width, height, focusX = 50, focusY = 50) {
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
  const sw = width / scale, sh = height / scale;
  const fx = Math.max(0, Math.min(100, Number(focusX))) / 100;
  const fy = Math.max(0, Math.min(100, Number(focusY))) / 100;
  const sx = (image.naturalWidth - sw) * fx, sy = (image.naturalHeight - sh) * fy;
  return [sx, sy, sw, sh];
}

function drawCover(ctx, image, x, y, width, height, fx = 50, fy = 50) {
  const [sx, sy, sw, sh] = cropRect(image, x, y, width, height, fx, fy);
  ctx.drawImage(image, sx, sy, sw, sh, x, y, width, height);
}

function roundedTile(ctx, image, x, y, width, height, radius, fx = 50, fy = 50) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  ctx.clip();
  drawCover(ctx, image, x, y, width, height, fx, fy);
  ctx.restore();
}

function gridLayout(count, width, height) {
  const columns = Math.ceil(Math.sqrt(count * width / height));
  const rows = Math.ceil(count / columns);
  const cellW = width / columns, cellH = height / rows;
  return Array.from({ length: count }, (_, i) => ({
    x: (i % columns) * cellW,
    y: Math.floor(i / columns) * cellH,
    width: cellW,
    height: cellH,
  }));
}

function collageLayout(count, width, height) {
  if (count === 2) return [
    { x: 0, y: 0, width: width * 0.6, height },
    { x: width * 0.6, y: 0, width: width * 0.4, height },
  ];
  if (count === 3) return [
    { x: 0, y: 0, width: width * 0.58, height },
    { x: width * 0.58, y: 0, width: width * 0.42, height: height * 0.5 },
    { x: width * 0.58, y: height * 0.5, width: width * 0.42, height: height * 0.5 },
  ];
  const rest = gridLayout(count - 1, width * 0.42, height);
  return [
    { x: 0, y: 0, width: width * 0.58, height },
    ...rest.map(rect => ({ ...rect, x: rect.x + width * 0.58 })),
  ];
}

function hexRgb(value) {
  const s = String(value || '#ffffff').replace('#', '');
  if (!/^[0-9a-f]{6}$/i.test(s)) throw new Error('সঠিক HEX রং বাছুন।');
  return [0, 2, 4].map(i => parseInt(s.slice(i, i + 2), 16));
}

function outputFormat(id, sourceType) {
  if (id === 'jpg-to-png' || ['passport-photo-maker', 'nid-photo-maker', 'photo-collage-maker', 'photo-grid-maker'].includes(id)) return ['image/png', 'png'];
  if (id === 'image-compressor' || id === 'png-to-jpg' || id === 'background-changer') return ['image/jpeg', 'jpg'];
  if (id === 'image-resizer' || id === 'image-cropper' || id === 'image-blur') {
    const type = sourceType === 'image/webp' ? 'image/webp' : sourceType === 'image/png' ? 'image/png' : 'image/jpeg';
    return [type, type.slice(6) === 'jpeg' ? 'jpg' : type.slice(6)];
  }
  return ['image/png', 'png'];
}

export async function processImage(id, values) {
  const files = values.files?.length ? values.files : [values.file].filter(Boolean);
  if (!files.length) throw new Error('আগে একটি ছবি বাছুন।');
  if (files.length > MAX_FILES) throw new Error(`একসাথে সর্বোচ্চ ${MAX_FILES}টি ছবি দিন।`);
  if (files.some(file => !file.type.startsWith('image/'))) throw new Error('শুধু ছবির ফাইল দিন।');
  if (files.some(file => file.size > 25 * 1024 * 1024)) throw new Error('প্রতি ছবি সর্বোচ্চ ২৫ MB হতে পারবে।');

  const images = await Promise.all(files.map(loadImage));
  let width = dimension(values.width, id === 'passport-photo-maker' ? 413 : 600, 'প্রস্থ');
  let height = dimension(values.height, id === 'passport-photo-maker' ? 531 : 600, 'উচ্চতা');
  if (id === 'image-compressor' || id === 'jpg-to-png' || id === 'png-to-jpg' || id === 'image-blur' || id === 'background-changer') {
    width = images[0].naturalWidth;
    height = images[0].naturalHeight;
  }
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: id === 'background-changer' });
  if (!ctx) throw new Error('এই browser-এ ছবির canvas চালু করা যায়নি।');

  if (['photo-collage-maker', 'photo-grid-maker'].includes(id)) {
    if (images.length < 2) throw new Error('কোলাজ/গ্রিড বানাতে অন্তত ২টি ছবি বাছুন।');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    const gap = Math.max(6, Math.round(Math.min(width, height) * (id === 'photo-grid-maker' ? 0.018 : 0.012)));
    const layout = id === 'photo-collage-maker' ? collageLayout(images.length, width, height) : gridLayout(images.length, width, height);
    layout.forEach((rect, index) => {
      const x = Math.round(rect.x + gap / 2), y = Math.round(rect.y + gap / 2);
      const w = Math.max(1, Math.round(rect.width - gap)), h = Math.max(1, Math.round(rect.height - gap));
      roundedTile(ctx, images[index], x, y, w, h, Math.min(gap, 18));
    });
  } else if (id === 'background-changer') {
    ctx.drawImage(images[0], 0, 0, width, height);
    const imageData = ctx.getImageData(0, 0, width, height), [r, g, b] = hexRgb(values.color);
    const tolerance = Math.max(0, Math.min(120, Number(values.threshold ?? 28)));
    for (let i = 0; i < imageData.data.length; i += 4) {
      const d = 255 - Math.min(imageData.data[i], imageData.data[i + 1], imageData.data[i + 2]);
      if (d <= tolerance) { imageData.data[i] = r; imageData.data[i + 1] = g; imageData.data[i + 2] = b; }
    }
    ctx.putImageData(imageData, 0, 0);
  } else if (id === 'image-blur') {
    const radius = Math.max(0, Math.min(40, Number(values.value ?? 8)));
    ctx.filter = `blur(${radius}px)`;
    ctx.drawImage(images[0], 0, 0, width, height);
    ctx.filter = 'none';
  } else if (id === 'image-cropper' || id === 'passport-photo-maker' || id === 'nid-photo-maker') {
    ctx.fillStyle = values.color || '#ffffff';
    ctx.fillRect(0, 0, width, height);
    drawCover(ctx, images[0], 0, 0, width, height, values.cropX ?? 50, values.cropY ?? 50);
  } else if (id === 'image-resizer') {
    const fit = values.fit || 'contain';
    if (fit === 'cover') drawCover(ctx, images[0], 0, 0, width, height);
    else if (fit === 'stretch') ctx.drawImage(images[0], 0, 0, width, height);
    else {
      const scale = Math.min(width / images[0].naturalWidth, height / images[0].naturalHeight);
      const w = images[0].naturalWidth * scale, h = images[0].naturalHeight * scale;
      ctx.drawImage(images[0], (width - w) / 2, (height - h) / 2, w, h);
    }
  } else {
    ctx.fillStyle = id === 'png-to-jpg' || id === 'image-compressor' ? '#ffffff' : 'transparent';
    if (ctx.fillStyle !== 'transparent') ctx.fillRect(0, 0, width, height);
    ctx.drawImage(images[0], 0, 0, width, height);
  }

  const [mime, extension] = outputFormat(id, files[0].type);
  const quality = Math.max(0.1, Math.min(1, Number(values.quality ?? 82) / 100));
  const blob = await new Promise(resolve => canvas.toBlob(resolve, mime, quality));
  if (!blob) throw new Error('প্রসেস করা ছবিটি তৈরি করা যায়নি।');
  const reduction = files.length === 1 && files[0].size ? Math.round((1 - blob.size / files[0].size) * 100) : null;
  const note = id === 'image-compressor' && reduction !== null ? ` · ${reduction >= 0 ? reduction + '% ছোট' : Math.abs(reduction) + '% বড়'}` : '';
  return {
    message: `${width} × ${height} px · ${(blob.size / 1024).toFixed(1)} KB${note}`,
    blob,
    fileName: `${id}.${extension}`,
  };
}
