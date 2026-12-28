export function getErrorDetails(error) {
  const message = error instanceof Error ? error.message : String(error)

  if (message.includes('Cara memperbaiki:')) return message

  return [
    `Terjadi kesalahan: ${message}`,
    'Cara memperbaiki: muat ulang halaman dan coba lagi.',
    'Jika masih gagal, hubungi pengelola aplikasi.',
  ].join('\n')
}
