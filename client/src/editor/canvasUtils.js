export function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Failed to read the selected file.'));
    reader.readAsDataURL(file);
  });
}

export function exportCanvasPreview(canvas) {
  if (!canvas) {
    return '';
  }

  const guideObjects = canvas.getObjects().filter((object) => String(object.name || '').startsWith('guide-slot-'));
  const previousVisibility = guideObjects.map((object) => object.visible);

  try {
    guideObjects.forEach((object) => {
      object.visible = false;
    });
    canvas.requestRenderAll();

    return canvas.toDataURL({
      format: 'png',
      quality: 0.9,
      multiplier: 0.7,
    });
  } catch {
    return '';
  } finally {
    guideObjects.forEach((object, index) => {
      object.visible = previousVisibility[index];
    });
    canvas.requestRenderAll();
  }
}
