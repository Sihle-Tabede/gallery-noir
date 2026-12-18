const MAX_EDGE = 2000;

/**
 * Shrinks a photo for the web before upload. Redrawing it also drops its hidden metadata,
 * such as the GPS position phones record in every picture.
 */
export const prepareImage = async (file) => {
  let bitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    throw new Error('This file could not be read as an image. Use a JPEG, PNG or WebP photo.');
  }
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const encode = (type) => new Promise((resolve) => canvas.toBlob(resolve, type, 0.86));
  // Browsers that cannot write WebP return a (large) PNG instead; JPEG is smaller.
  const webp = await encode('image/webp');
  const blob = webp?.type === 'image/webp' ? webp : await encode('image/jpeg');
  if (!blob) throw new Error('This image could not be prepared. Try a smaller one.');
  return blob;
};
