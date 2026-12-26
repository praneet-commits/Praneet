const cache = new WeakMap<File, Promise<File>>()
const LIMIT = 1920

/** Re-encodes each photo at up to 1920px. This also removes location data stored in the original. */
export function preparePhoto(file: File): Promise<File> {
  let p = cache.get(file)
  if (!p) cache.set(file, (p = encode(file)))
  return p
}
async function encode(file: File) {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
    .catch(() => { throw new Error(`${file.name} could not be read. Remove it and add another photo.`) })
  const scale = Math.min(1, LIMIT / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(bitmap.width * scale))
  canvas.height = Math.max(1, Math.round(bitmap.height * scale))
  const g = canvas.getContext('2d')!
  g.fillStyle = '#fff'
  g.fillRect(0, 0, canvas.width, canvas.height)
  g.imageSmoothingQuality = 'high'
  g.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  const blob = await new Promise<Blob | null>(r => canvas.toBlob(r, 'image/jpeg', 0.86))
  if (!blob) throw new Error(`${file.name} could not be prepared. Remove it and add another photo.`)
  return new File([blob], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' })
}
