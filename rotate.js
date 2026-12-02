// rotate.js — 由 OpenRouter 免费模型生成（openrouter/free 路由），Yuzu 已用测试 PDF 验证
// 用法：const bytes = await rotatePdfBytes(arrayBuffer, 90|180|270)
async function rotatePdfBytes(inputArrayBuffer, angle) {
  if (angle !== 90 && angle !== 180 && angle !== 270) {
    throw new Error('Angle must be 90, 180, or 270');
  }
  const doc = await PDFLib.PDFDocument.load(inputArrayBuffer);
  const pages = doc.getPages();
  for (const page of pages) {
    const currentAngle = page.getRotation().angle;
    const newAngle = currentAngle + angle;
    page.setRotation(PDFLib.degrees(newAngle % 360));
  }
  return await doc.save();
}
// rotatePdfBytesSel + fitRect — 由 OpenRouter 免费模型生成（ERNIE 免费版），Yuzu 已验证
async function rotatePdfBytesSel(arrayBuffer, angle, pages) {
  if (angle !== 90 && angle !== 180 && angle !== 270) throw new Error('Angle must be 90, 180, or 270');
  const doc = await PDFLib.PDFDocument.load(arrayBuffer);
  const idx = pages === null ? doc.getPages().map((_, i) => i) : pages;
  for (const i of idx) {
    const page = doc.getPage(i);
    page.setRotation(PDFLib.degrees((page.getRotation().angle + angle) % 360));
  }
  return await doc.save();
}

function fitRect(imgW, imgH, pageW, pageH) {
  const scale = Math.min(pageW / imgW, pageH / imgH);
  const width = imgW * scale;
  const height = imgH * scale;
  return { x: (pageW - width) / 2, y: (pageH - height) / 2, width, height };
}

// buildOrganizedPdf — 由 OpenRouter 免费模型生成（ERNIE 免费版），Yuzu 已验证
async function buildOrganizedPdf(arrayBuffer, items) {
  const src = await PDFLib.PDFDocument.load(arrayBuffer);
  const out = await PDFLib.PDFDocument.create();
  for (const it of items) {
    const [page] = await out.copyPages(src, [it.src]);
    if (it.add) page.setRotation(PDFLib.degrees((page.getRotation().angle + it.add) % 360));
    out.addPage(page);
  }
  return await out.save();
}
