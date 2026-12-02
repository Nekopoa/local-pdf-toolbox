// normalizeToA4 + rasterizePdf — 由 OpenRouter 免费模型生成，Yuzu 审查修正三处（create 写法、页数 API、自动方向判断）并验证
async function normalizeToA4(arrayBuffer, mode) {
  const src = await PDFLib.PDFDocument.load(arrayBuffer);
  const srcBytes = await src.save();
  const out = await PDFLib.PDFDocument.create();
  for (let i = 0; i < src.getPageCount(); i++) {
    const [emb] = await out.embedPdf(srcBytes, [i]);
    let pw, ph;
    if (mode === 'portrait') { pw = 595; ph = 842; }
    else if (mode === 'landscape') { pw = 842; ph = 595; }
    else { if (emb.width > emb.height) { pw = 842; ph = 595; } else { pw = 595; ph = 842; } }
    const page = out.addPage([pw, ph]);
    page.drawRectangle({ x: 0, y: 0, width: pw, height: ph, color: PDFLib.rgb(1, 1, 1) });
    const r = fitRect(emb.width, emb.height, pw, ph);
    page.drawPage(emb, { x: r.x, y: r.y, width: r.width, height: r.height });
  }
  return await out.save();
}

async function rasterizePdf(arrayBuffer, dpi, gray) {
  const pdf = await (await loadPdfJs()).getDocument({ data: arrayBuffer.slice(0) }).promise;
  const out = await PDFLib.PDFDocument.create();
  const scale = dpi / 72;
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const vp = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    canvas.width = Math.floor(vp.width);
    canvas.height = Math.floor(vp.height);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: ctx, viewport: vp }).promise;
    if (gray) {
      const id = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const d = id.data;
      for (let j = 0; j < d.length; j += 4) {
        const v = Math.round(0.299 * d[j] + 0.587 * d[j + 1] + 0.114 * d[j + 2]);
        d[j] = d[j + 1] = d[j + 2] = v;
      }
      ctx.putImageData(id, 0, 0);
    }
    const jpegBuffer = await new Promise(r => canvas.toBlob(b => r(b.arrayBuffer()), 'image/jpeg', 0.82));
    const img = await out.embedJpg(jpegBuffer);
    const p = out.addPage([vp.width, vp.height]);
    p.drawImage(img, { x: 0, y: 0, width: vp.width, height: vp.height });
  }
  return await out.save();
}
