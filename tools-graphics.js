export async function makeGraphic(id, v) {
  let width = 1200, height = 800;
  if (id === 'facebook-cover-maker') [width, height] = [1640, 624];
  if (id === 'youtube-banner-maker') [width, height] = [2560, 1440];
  if (id.includes('card-maker')) [width, height] = [1050, 600];
  if (id === 'logo-presentation-maker') [width, height] = [1200, 900];

  await document.fonts.ready;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const isIslamic = id.includes('islamic-');
  const accent = v.color || (isIslamic ? '#075b49' : '#075783');
  const fontFamily = '"Almuafy Bornomala", "Almuafy Inter", sans-serif';
  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, accent);
  gradient.addColorStop(1, isIslamic ? '#12372f' : '#101f36');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  if (v.file) {
    const image = await new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = URL.createObjectURL(v.file);
    });
    const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
    const imageWidth = image.naturalWidth * scale;
    const imageHeight = image.naturalHeight * scale;
    ctx.globalAlpha = 0.42;
    ctx.drawImage(image, (width - imageWidth) / 2, (height - imageHeight) / 2, imageWidth, imageHeight);
    ctx.globalAlpha = 1;
  }

  if (id === 'logo-presentation-maker') {
    ctx.fillStyle = '#fff';
    ctx.shadowColor = '#00000055';
    ctx.shadowBlur = 32;
    ctx.fillRect(width * 0.1, height * 0.12, width * 0.8, height * 0.76);
    ctx.shadowBlur = 0;
    if (v.file) {
      const image = await new Promise((resolve, reject) => {
        const img = new Image(); img.onload = () => resolve(img); img.onerror = reject;
        img.src = URL.createObjectURL(v.file);
      });
      const scale = Math.min(width * 0.58 / image.naturalWidth, height * 0.45 / image.naturalHeight);
      const imageWidth = image.naturalWidth * scale, imageHeight = image.naturalHeight * scale;
      ctx.drawImage(image, (width - imageWidth) / 2, (height - imageHeight) / 2, imageWidth, imageHeight);
    }
    if (v.name) {
      ctx.fillStyle = '#173047'; ctx.textAlign = 'center'; ctx.font = `700 38px ${fontFamily}`;
      ctx.fillText(v.name, width / 2, height * 0.82);
    }
  } else if (id.includes('card-maker')) {
    ctx.fillStyle = '#fff'; ctx.fillRect(width * 0.06, height * 0.1, width * 0.88, height * 0.8);
    ctx.fillStyle = accent; ctx.fillRect(width * 0.06, height * 0.1, width * 0.24, height * 0.8);
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = `700 38px ${fontFamily}`;
    ctx.fillText((v.name || 'Your Name').slice(0, 25), width * 0.18, height * 0.48);
    ctx.fillStyle = '#173047'; ctx.textAlign = 'left'; ctx.font = `700 48px ${fontFamily}`;
    ctx.fillText(v.name || 'Your Name', width * 0.36, height * 0.36);
    ctx.font = `26px ${fontFamily}`;
    let y = height * 0.48;
    [v.notes, v.phone, v.email, v.address].filter(Boolean).forEach(text => {
      ctx.fillText(String(text).slice(0, 56), width * 0.36, y); y += 42;
    });
  } else {
    if (v.file) { ctx.fillStyle = '#00000066'; ctx.fillRect(0, 0, width, height); }
    else {
      ctx.fillStyle = '#ffffff18'; ctx.beginPath(); ctx.arc(width * 0.84, height * 0.2, Math.min(width, height) * 0.28, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(width * 0.12, height * 0.9, Math.min(width, height) * 0.38, 0, 7); ctx.fill();
    }
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const defaults = { 'product-label-maker': 'PRODUCT LABEL', 'product-sticker-maker': '✦', 'islamic-greeting-card-maker': 'السلام عليكم', 'islamic-poster-maker': 'بسم الله الرحمن الرحيم' };
    ctx.font = `700 ${Math.round(Math.min(width, height) * 0.085)}px ${fontFamily}`;
    ctx.fillText((v.name || defaults[id] || 'ALMUAFY DESIGN').trim().slice(0, 42), width / 2, height * 0.43);
    if (v.notes) {
      ctx.font = `${Math.round(Math.min(width, height) * 0.043)}px ${fontFamily}`;
      String(v.notes).split(/\r?\n/).slice(0, 3).forEach((line, index) => ctx.fillText(line.slice(0, 70), width / 2, height * 0.56 + index * Math.min(width, height) * 0.06));
    }
    if (isIslamic) { ctx.font = `${Math.round(Math.min(width, height) * 0.16)}px ${fontFamily}`; ctx.fillText('☾', width * 0.84, height * 0.18); }
  }

  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('PNG তৈরি করা যায়নি।');
  return { message: `PNG design ready · ${width} × ${height} px`, blob, fileName: `${id}.png` };
}
