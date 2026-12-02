// enableSort + imgExportBytes — 由 OpenRouter 免费模型生成，Yuzu 审查（补 pointercancel 处理）
// enableSort: pointer-based drag reorder + tap detection for a container of item elements
function enableSort(container, opts) {
  const o = opts || {};
  if (container._sortHandler) {
    container.removeEventListener('pointerdown', container._sortHandler);
  }

  function onPointerDown(e) {
    if (e.target.closest('button,input,select,textarea,a')) return;

    let item = null;
    for (let child of container.children) {
      if (child.contains(e.target)) {
        item = child;
        break;
      }
    }
    if (!item) return;

    const startX = e.clientX;
    const startY = e.clientY;
    const startIndex = Array.prototype.indexOf.call(container.children, item);
    let active = false;

    function onPointerMove(ev) {
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;

      if (!active) {
        if (Math.hypot(dx, dy) > 8) {
          active = true;
          item.classList.add('dragging');
          item.style.width = item.offsetWidth + 'px';
          container.style.touchAction = 'none';
        } else {
          return;
        }
      }

      const px = ev.clientX;
      const py = ev.clientY;
      const rowTol = item.offsetHeight / 2;
      let insertBeforeItem = null;

      for (let child of container.children) {
        if (child === item) continue;
        const rect = child.getBoundingClientRect();
        const cy = rect.top + rect.height / 2;
        const cx = rect.left + rect.width / 2;

        let after = false;
        if (Math.abs(cy - py) <= rowTol) {
          after = cx > px;
        } else {
          after = cy > py;
        }

        if (after) {
          insertBeforeItem = child;
          break;
        }
      }

      if (insertBeforeItem) {
        container.insertBefore(item, insertBeforeItem);
      } else {
        container.appendChild(item);
      }
    }

    function onPointerUp() {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      container.style.touchAction = '';

      if (active) {
        item.classList.remove('dragging');
        item.style.width = '';
        const newIndex = Array.prototype.indexOf.call(container.children, item);
        if (newIndex !== startIndex && o.onMove) {
          o.onMove(startIndex, newIndex);
        }
      } else if (o.onTap) {
        o.onTap(startIndex);
      }
    }

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
  }

  container._sortHandler = onPointerDown;
  container.addEventListener('pointerdown', onPointerDown);
}

async function imgExportBytes(file, rot) {
  if (rot === 0) {
    return { buffer: await file.arrayBuffer(), isJpeg: file.type === 'image/jpeg' };
  }

  const url = URL.createObjectURL(file);
  const img = new Image();
  await new Promise((resolve, reject) => {
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve();
    };
    img.onerror = (e) => {
      URL.revokeObjectURL(url);
      reject(e);
    };
    img.src = url;
  });

  let canvasWidth, canvasHeight;
  if (rot === 90 || rot === 270) {
    canvasWidth = img.naturalHeight;
    canvasHeight = img.naturalWidth;
  } else {
    canvasWidth = img.naturalWidth;
    canvasHeight = img.naturalHeight;
  }

  const canvas = document.createElement('canvas');
  canvas.width = canvasWidth;
  canvas.height = canvasHeight;
  const ctx = canvas.getContext('2d');

  ctx.translate(canvasWidth / 2, canvasHeight / 2);
  ctx.rotate((rot * Math.PI) / 180);
  ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  return { buffer: await blob.arrayBuffer(), isJpeg: false };
}
