// Fotoğrafları yüklemeden önce tarayıcıda küçültüp JPEG'e çevirir (~120-200 KB), PDF'leri doğrudan geçirir.
const EN_COK_BAYT = 5 * 1024 * 1024
const EN_GENIS_PX = 1400

export async function ekHazirla(dosya: File): Promise<{ blob: Blob; uzanti: string; tur: string }> {
  if (dosya.type === 'application/pdf') {
    if (dosya.size > EN_COK_BAYT) {
      throw new Error('PDF dosyası en çok 5 MB olabilir.')
    }
    return { blob: dosya, uzanti: 'pdf', tur: 'application/pdf' }
  }

  if (!dosya.type.startsWith('image/')) {
    throw new Error('Yalnız fotoğraf (JPG, PNG, WebP) ya da PDF ekleyebilirsin.')
  }

  const bitmap = await createImageBitmap(dosya).catch(() => null)
  if (!bitmap) {
    if (dosya.size > EN_COK_BAYT) throw new Error('Fotoğraf en çok 5 MB olabilir.')
    const uz = dosya.type === 'image/png' ? 'png' : dosya.type === 'image/webp' ? 'webp' : 'jpg'
    return { blob: dosya, uzanti: uz, tur: dosya.type }
  }

  try {
    const oran = Math.min(1, EN_GENIS_PX / Math.max(bitmap.width, bitmap.height))
    const w = Math.max(1, Math.round(bitmap.width * oran))
    const h = Math.max(1, Math.round(bitmap.height * oran))
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Fotoğraf işlenemedi.')
    ctx.drawImage(bitmap, 0, 0, w, h)
    const blob = await new Promise<Blob | null>(res => canvas.toBlob(res, 'image/jpeg', 0.82))
    if (!blob) throw new Error('Fotoğraf sıkıştırılamadı.')
    if (blob.size > EN_COK_BAYT) throw new Error('Fotoğraf 5 MB sınırını aşıyor.')
    return { blob, uzanti: 'jpg', tur: 'image/jpeg' }
  } finally {
    bitmap.close()
  }
}

export function pdfMi(yol: string): boolean {
  return yol.toLowerCase().endsWith('.pdf') || yol.startsWith('data:application/pdf')
}
