const MAX_SIDE = 4096;
const MAX_FILES = 20;
const NID_WIDTH = 1800;
const NID_HEIGHT = 620;

function dimension(value, fallback, name) {
  const n = Math.round(Number(value) || fallback);
  if (!Number.isFinite(n) || n < 1 || n > MAX_SIDE) throw new Error(`${name} 1–${MAX_SIDE}px-এর মধ্যে দিন।`);
  return n;
}

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file), image = new Image();
    image.onload = () => { URL.revokeObjectURL(url); resolve(image); };
    image.onerror = () => { URL.revokeObjectURL(url); reject(new Error('ছবিটি খোলা যায়নি। JPG, PNG বা WebP বেছে নিন।')); };
    image.src = url;
  });
}

function hexRgb(value) {
  const s = String(value || '#ffffff').replace('#', '');
  if (!/^[0-9a-f]{6}$/i.test(s)) throw new Error('সঠিক HEX রং বাছুন।');
  return [0, 2, 4].map(i => parseInt(s.slice(i, i + 2), 16));
}

function filter(values) {
  const brightness = Math.max(50, Math.min(150, Number(values.brightness ?? 100)));
  const enhancement = Math.max(0, Math.min(100, Number(values.enhance ?? 0)));
  return `brightness(${brightness}%) contrast(${100 + enhancement}%)`;
}

function sourceFiles(id, values) {
  if (id === 'nid-photo-maker') return [values.front, values.back].filter(file => file instanceof File && file.size);
  return values.files?.length ? values.files : [values.file].filter(Boolean);
}

function crop(ctx, image, x, y, width, height, fx = 50, fy = 50) {
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
  const sw = width / scale, sh = height / scale;
  const sx = (image.naturalWidth - sw) * Math.max(0, Math.min(100, Number(fx))) / 100;
  const sy = (image.naturalHeight - sh) * Math.max(0, Math.min(100, Number(fy))) / 100;
  ctx.drawImage(image, sx, sy, sw, sh, x, y, width, height);
}

function layout(count, width, height, collage) {
  if (collage && count === 2) return [
    { x: 0, y: 0, width: width * .6, height },
    { x: width * .6, y: 0, width: width * .4, height },
  ];
  if (collage && count === 3) return [
    { x: 0, y: 0, width: width * .58, height },
    { x: width * .58, y: 0, width: width * .42, height: height * .5 },
    { x: width * .58, y: height * .5, width: width * .42, height: height * .5 },
  ];
  const columns = Math.ceil(Math.sqrt(count * width / height)), rows = Math.ceil(count / columns);
  return Array.from({ length: count }, (_, i) => ({ x: i % columns * width / columns, y: Math.floor(i / columns) * height / rows, width: width / columns, height: height / rows }));
}

function removeShadows(ctx, width, height, amount) {
  const strength = Math.max(0, Math.min(100, Number(amount ?? 0))) / 100;
  if (!strength) return;
  const frame = ctx.getImageData(0, 0, width, height);
  for (let i = 0; i < frame.data.length; i += 4) {
    const luminance = (frame.data[i] * .2126 + frame.data[i + 1] * .7152 + frame.data[i + 2] * .0722) / 255;
    const lift = strength * Math.max(0, 1 - luminance * 1.65) * 58;
    frame.data[i] = Math.min(255, frame.data[i] + lift);
    frame.data[i + 1] = Math.min(255, frame.data[i + 1] + lift);
    frame.data[i + 2] = Math.min(255, frame.data[i + 2] + lift);
  }
  ctx.putImageData(frame, 0, 0);
}

function quantizeForPng(ctx, width, height, quality) {
  const bits = Math.max(5, Math.min(8, Math.round(4 + Math.max(30, Math.min(95, Number(quality ?? 82))) / 25)));
  const levels = (1 << bits) - 1, frame = ctx.getImageData(0, 0, width, height);
  for (let i = 0; i < frame.data.length; i += 4) {
    for (let channel = 0; channel < 3; channel++) {
      frame.data[i + channel] = Math.round(Math.round(frame.data[i + channel] * levels / 255) * 255 / levels);
    }
  }
  ctx.putImageData(frame, 0, 0);
}

function dataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('ছবির প্রিন্ট কপি তৈরি করা যায়নি।'));
    reader.readAsDataURL(blob);
  });
}

function selectedNidRect(image, values, side) {
  const number = (key, fallback) => Math.max(0, Math.min(1000, Number(values[side + key] ?? fallback))) / 1000;
  const x = number('CropX', 250), y = number('CropY', 250);
  const width = number('CropW', 500), height = number('CropH', 500);
  const sx = Math.round(x * image.naturalWidth), sy = Math.round(y * image.naturalHeight);
  return { sx, sy, sw: Math.max(1, Math.min(image.naturalWidth - sx, Math.round(width * image.naturalWidth))), sh: Math.max(1, Math.min(image.naturalHeight - sy, Math.round(height * image.naturalHeight))) };
}

function drawSelectedNid(ctx, image, x, y, width, height, values, side) {
  const rect = selectedNidRect(image, values, side);
  ctx.drawImage(image, rect.sx, rect.sy, rect.sw, rect.sh, x, y, width, height);
}

async function nidPrintBlob(file, image, values, side) {
  const canvas = document.createElement('canvas'); canvas.width = 856; canvas.height = 540;
  const ctx = canvas.getContext('2d', { willReadFrequently: Number(values.shadowRemove) > 0 });
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.save(); ctx.filter = filter(values); drawSelectedNid(ctx, image, 0, 0, canvas.width, canvas.height, values, side); ctx.restore();
  removeShadows(ctx, canvas.width, canvas.height, values.shadowRemove);
  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('NID প্রিন্টের ছবি তৈরি করা যায়নি।');
  return blob;
}

function mimeFor(id, sourceType) {
  // Conversion tools retain their explicitly requested target format. Every
  // other image tool follows the site's PNG download rule.
  if (id === 'png-to-jpg') return ['image/jpeg', 'jpg'];
  return ['image/png', 'png'];
}

export async function processImage(id, values) {
  const files = sourceFiles(id, values);
  if (!files.length) throw new Error('আগে একটি ছবি বাছুন।');
  if (files.length > MAX_FILES) throw new Error(`একসাথে সর্বোচ্চ ${MAX_FILES}টি ছবি দিন।`);
  if (files.some(file => !file.type.startsWith('image/'))) throw new Error('শুধু ছবির ফাইল দিন।');
  if (files.some(file => file.size > 25 * 1024 * 1024)) throw new Error('প্রতি ছবি সর্বোচ্চ ২৫ MB হতে পারবে।');

  const images = await Promise.all(files.map(loadImage));
  let width = dimension(values.width, id === 'passport-photo-maker' ? 413 : id === 'nid-photo-maker' ? NID_WIDTH : 600, 'প্রস্থ');
  let height = dimension(values.height, id === 'passport-photo-maker' ? 531 : id === 'nid-photo-maker' ? NID_HEIGHT : 600, 'উচ্চতা');
  if (id === 'nid-photo-maker') { width = NID_WIDTH; height = NID_HEIGHT; }
  if (['image-compressor', 'jpg-to-png', 'png-to-jpg', 'image-blur', 'background-changer'].includes(id)) {
    width = images[0].naturalWidth; height = images[0].naturalHeight;
  }
  const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: id === 'background-changer' || Number(values.shadowRemove) > 0 });
  if (!ctx) throw new Error('এই browser-এ ছবির canvas চালু করা যায়নি।');

  if (id === 'nid-photo-maker') {
    ctx.fillStyle = '#f2f5f6'; ctx.fillRect(0, 0, width, height);
    const cardW = (width - 48) / 2, cardH = cardW * 54 / 85.6;
    const front = values.front?.size ? images[0] : null;
    const back = values.back?.size ? images[values.front?.size ? 1 : 0] : null;
    [front, back].forEach((image, index) => {
      const x = 12 + index * (cardW + 24), y = (height - cardH) / 2;
      ctx.fillStyle = '#fff'; ctx.fillRect(x, y, cardW, cardH);
      const side = index === 0 ? 'front' : 'back';
      if (image) { ctx.save(); ctx.filter = filter(values); drawSelectedNid(ctx, image, x + 7, y + 7, cardW - 14, cardH - 14, values, side); ctx.restore(); }
      else { ctx.fillStyle = '#dce5e8'; ctx.fillRect(x + 7, y + 7, cardW - 14, cardH - 14); }
      ctx.strokeStyle = '#aab9bf'; ctx.lineWidth = 2; ctx.strokeRect(x, y, cardW, cardH);
    });
  } else if (['photo-collage-maker', 'photo-grid-maker'].includes(id)) {
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, width, height);
    const gap = Math.max(6, Math.round(Math.min(width, height) * (id === 'photo-grid-maker' ? .018 : .012)));
    layout(images.length, width, height, id === 'photo-collage-maker').forEach((rect, index) => {
      const x = Math.round(rect.x + gap / 2), y = Math.round(rect.y + gap / 2), w = Math.max(1, Math.round(rect.width - gap)), h = Math.max(1, Math.round(rect.height - gap));
      ctx.save(); ctx.filter = filter(values); ctx.beginPath(); ctx.roundRect(x, y, w, h, Math.min(gap, 18)); ctx.clip(); crop(ctx, images[index], x, y, w, h); ctx.restore();
    });
  } else if (id === 'background-changer') {
    ctx.save(); ctx.filter = filter(values); ctx.drawImage(images[0], 0, 0, width, height); ctx.restore();
    const frame = ctx.getImageData(0, 0, width, height), [r, g, b] = hexRgb(values.color);
    const tolerance = Math.max(0, Math.min(120, Number(values.threshold ?? 28)));
    for (let i = 0; i < frame.data.length; i += 4) {
      const distance = 255 - Math.min(frame.data[i], frame.data[i + 1], frame.data[i + 2]);
      if (distance <= tolerance) { frame.data[i] = r; frame.data[i + 1] = g; frame.data[i + 2] = b; }
    }
    ctx.putImageData(frame, 0, 0);
  } else if (id === 'image-blur') {
    const radius = Math.max(0, Math.min(40, Number(values.value ?? 8)));
    ctx.filter = `${filter(values)} blur(${radius}px)`; ctx.drawImage(images[0], 0, 0, width, height); ctx.filter = 'none';
  } else if (['image-cropper', 'passport-photo-maker'].includes(id)) {
    ctx.fillStyle = values.color || '#ffffff'; ctx.fillRect(0, 0, width, height);
    ctx.save(); ctx.filter = filter(values); crop(ctx, images[0], 0, 0, width, height, values.cropX ?? 50, values.cropY ?? 50); ctx.restore();
  } else if (id === 'image-resizer') {
    const fit = values.fit || 'contain'; ctx.save(); ctx.filter = filter(values);
    if (fit === 'cover') crop(ctx, images[0], 0, 0, width, height);
    else if (fit === 'stretch') ctx.drawImage(images[0], 0, 0, width, height);
    else { const scale = Math.min(width / images[0].naturalWidth, height / images[0].naturalHeight), w = images[0].naturalWidth * scale, h = images[0].naturalHeight * scale; ctx.drawImage(images[0], (width - w) / 2, (height - h) / 2, w, h); }
    ctx.restore();
  } else {
    if (id === 'png-to-jpg' || id === 'image-compressor') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, width, height); }
    ctx.save(); ctx.filter = filter(values); ctx.drawImage(images[0], 0, 0, width, height); ctx.restore();
  }
  if (id !== 'background-changer') removeShadows(ctx, width, height, values.shadowRemove);
  if (id === 'image-compressor') quantizeForPng(ctx, width, height, values.quality);

  const [mime, extension] = mimeFor(id, files[0].type), quality = Math.max(.1, Math.min(1, Number(values.quality ?? 82) / 100));
  const blob = await new Promise(resolve => canvas.toBlob(resolve, mime, quality));
  if (!blob) throw new Error('প্রসেস করা ছবিটি তৈরি করা যায়নি।');
  const reduction = files.length === 1 ? Math.round((1 - blob.size / files[0].size) * 100) : null;
  const note = id === 'image-compressor' && reduction !== null ? ` · ${reduction >= 0 ? reduction + '% ছোট' : Math.abs(reduction) + '% বড়'}` : '';
  const result = { message: `${width} × ${height} px · ${(blob.size / 1024).toFixed(1)} KB${note}`, blob, fileName: `${id}.${extension}` };
  if (id === 'nid-photo-maker' && values.front?.size && values.back?.size) {
    const cards = await Promise.all([nidPrintBlob(values.front, images[0], values, 'front'), nidPrintBlob(values.back, images[1], values, 'back')]);
    result.printImages = await Promise.all(cards.map(dataUrl));
  }
  if (id === 'nid-photo-maker' && !(values.front?.size && values.back?.size)) result.message += ' · NID-এর দুই পাশের ছবি দিন';
  return result;
}
