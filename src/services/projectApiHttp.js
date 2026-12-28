export class ApiRequestError extends Error {
  constructor(message, status) {
    super(message)
    this.name = 'ApiRequestError'
    this.status = status
  }
}

const actionLabels = {
  GET: 'memuat',
  POST: 'membuat',
  PUT: 'mengedit',
  DELETE: 'menghapus',
}

function getRecoveryAdvice(status, method) {
  if (status === 400) {
    return 'Periksa kembali nama, klien, kategori, tanggal, dan data proyek lainnya, lalu coba lagi.'
  }
  if (status === 401 || status === 403) {
    return 'Periksa izin akses dan konfigurasi API untuk resource proyek.'
  }
  if (status === 404) {
    return method === 'GET'
      ? 'Periksa URL API dan nama resource proyek.'
      : 'Proyek mungkin sudah dihapus atau ID-nya tidak valid. Muat ulang halaman untuk menyegarkan data.'
  }
  if (status === 409) {
    return 'Muat ulang daftar proyek untuk mengambil data terbaru, lalu ulangi perubahan.'
  }
  if (status === 429) {
    return 'Terlalu banyak permintaan. Tunggu sebentar sebelum mencoba lagi.'
  }
  if (status >= 500) {
    return 'Server API sedang bermasalah. Coba lagi beberapa saat, atau hubungi pengelola API.'
  }

  return 'Muat ulang halaman dan coba lagi. Jika masih gagal, periksa konfigurasi API.'
}

function getResponseMessage(responseText) {
  if (!responseText) return ''

  try {
    const body = JSON.parse(responseText)
    if (typeof body === 'string') return body.slice(0, 200)
    if (body && typeof body === 'object') {
      const message = body.message || body.error || body.details
      if (typeof message === 'string') return message.slice(0, 200)
    }
  } catch {
    return responseText.slice(0, 200)
  }

  return ''
}

export async function request(url, options = {}) {
  const method = options.method || 'GET'
  let response

  try {
    response = await fetch(url, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    })
  } catch (error) {
    if (!(error instanceof TypeError)) throw error

    throw new Error(
      'Tidak dapat terhubung ke server proyek.\n' +
      `Penyebab: ${error.message}\n` +
      'Cara memperbaiki: periksa koneksi internet, URL API, dan izin CORS server, lalu coba lagi.',
      { cause: error },
    )
  }

  const responseText = response.status === 204 ? '' : await response.text()

  if (!response.ok) {
    throw new ApiRequestError(
      `Gagal ${actionLabels[method] || 'memproses'} proyek (HTTP ${response.status}).\n` +
      `Penyebab: ${getResponseMessage(responseText) || 'Server menolak permintaan.'}\n` +
      `Cara memperbaiki: ${getRecoveryAdvice(response.status, method)}`,
      response.status,
    )
  }

  if (!responseText) return null

  try {
    return JSON.parse(responseText)
  } catch {
    throw new Error(
      `Server memberikan respons yang tidak dapat dibaca saat ${actionLabels[method] || 'memproses'} proyek.\n` +
      'Cara memperbaiki: periksa respons dan konfigurasi API, lalu coba lagi.',
    )
  }
}
