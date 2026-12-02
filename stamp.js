// stampPdf + textImage — 由 OpenRouter 免费模型生成（路由器/textImage 为 ERNIE 免费版），Yuzu 已验证
async function stampPdf(arrayBuffer, wm, nums) {
  const doc = await PDFLib.PDFDocument.load(arrayBuffer);
  const total = doc.getPageCount();
  const img = wm ? await doc.embedPng(wm.png) : null;
  const font = nums ? await doc.embedFont(PDFLib.StandardFonts.Helvetica) : null;
  const pages = doc.getPages();
  for (let i = 0; i < pages.length; i++) {
    const page = pages[i];
    const W = page.getWidth();
    const H = page.getHeight();
    if (wm) {
      const frac = wm.mode === 'br' ? 0.3 : 0.6;
      const dims = img.scaleToFit(W * frac, H * frac);
      const x = wm.mode === 'br' ? W - dims.width - 24 : (W - dims.width) / 2;
      const y = wm.mode === 'br' ? 24 : (H - dims.height) / 2;
      page.drawImage(img, { x, y, width: dims.width, height: dims.height, opacity: wm.opacity, rotate: wm.mode === 'diag' ? PDFLib.degrees(-30) : PDFLib.degrees(0) });
    }
    if (nums) {
      const text = nums.style === 'plain' ? String(i + 1) : nums.style === 'frac' ? (i + 1) + ' / ' + total : 'Page ' + (i + 1) + ' of ' + total;
      const size = 10;
      const tw = font.widthOfTextAtSize(text, size);
      const x = nums.pos === 'bc' ? (W - tw) / 2 : W - tw - 24;
      page.drawText(text, { x, y: 18, size, font, color: PDFLib.rgb(0.4, 0.4, 0.4) });
    }
  }
  return await doc.save();
}

async function textImage(text, px, color) {
  const c = document.createElement('canvas');
  const x = c.getContext('2d');
  x.font = 'bold ' + px + 'px sans-serif';
  const w = x.measureText(text).width;
  c.width = Math.ceil(w) + 20;
  c.height = px + 24;
  x.font = 'bold ' + px + 'px sans-serif';
  x.fillStyle = color;
  x.textBaseline = 'middle';
  x.fillText(text, 10, c.height / 2);
  return new Promise((res, rej) => c.toBlob(async b => {
    try { res(await b.arrayBuffer()); } catch (e) { rej(e); }
  }, 'image/png'));
}
