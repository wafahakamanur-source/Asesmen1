const BASE_URL = 'https://6b2a0c2f9778255df6343bb7.mockapi.io'
const RESOURCE_NAME = 'users'
const API_URL = `${BASE_URL}/${RESOURCE_NAME}`

const actionLabels = {
  GET: 'memuat',
  POST: 'membuat',
  PUT: 'mengedit',
  DELETE: 'menghapus',
}

class ApiRequestError extends Error {
  constructor(message, status) {
    super(message)
    this.name = 'ApiRequestError'
    this.status = status
  }
}

function getRecoveryAdvice(status, method) {
  if (status === 400) return 'Periksa kembali nama, klien, kategori, tanggal, dan data proyek lainnya, lalu coba lagi.'
  if (status === 401 || status === 403) return 'Periksa izin akses dan konfigurasi API untuk resource proyek.'
  if (status === 404) return method === 'GET'
    ? 'Periksa URL API dan nama resource proyek.'
    : 'Proyek mungkin sudah dihapus atau ID-nya tidak valid. Muat ulang halaman untuk menyegarkan data.'
  if (status === 409) return 'Muat ulang daftar proyek untuk mengambil data terbaru, lalu ulangi perubahan.'
  if (status === 429) return 'Terlalu banyak permintaan. Tunggu sebentar sebelum mencoba lagi.'
  if (status >= 500) return 'Server API sedang bermasalah. Coba lagi beberapa saat, atau hubungi pengelola API.'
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

async function request(url, options = {}) {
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
    const serverMessage = getResponseMessage(responseText)
    throw new ApiRequestError(
      `Gagal ${actionLabels[method] || 'memproses'} proyek (HTTP ${response.status}).\n` +
      `Penyebab: ${serverMessage || 'Server menolak permintaan.'}\n` +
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

function getProjectApiId(project) {
  const targetId = project.apiId ?? (
    String(project.id).startsWith('local-') ? null : project.id
  )

  if (targetId === null || targetId === undefined || String(targetId).trim() === '') {
    throw new Error(
      'ID proyek tidak tersedia sehingga perubahan tidak dapat dikirim ke server.\n' +
      'Cara memperbaiki: muat ulang halaman untuk menyegarkan data proyek, lalu coba lagi.',
    )
  }

  return targetId
}

const clients = [
  'Northstar Studio',
  'Forma & Co.',
  'Goodwell',
  'June Homes',
  'Fieldwork',
  'Common Ground',
]

const categories = ['Brand identity', 'Web design', 'Product design', 'Marketing']
const statuses = ['In progress', 'Planning', 'Completed', 'In progress', 'On hold']

function futureDate(offset) {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  return date.toISOString().slice(0, 10)
}

function fromPost(post, index) {
  const defaultStatus = statuses[index % statuses.length]
  const status = statuses.includes(post.status) ? post.status : defaultStatus
  const defaultProgress = status === 'Completed'
    ? 100
    : status === 'On hold'
      ? 18
      : status === 'Planning'
        ? [10, 25, 34][index % 3]
        : [42, 68, 82][index % 3]

  const rawTitle = typeof post.title === 'string'
    ? post.title
    : typeof post.name === 'string'
      ? post.name
      : `Project ${index + 1}`
  const rawBody = typeof post.description === 'string'
    ? post.description
    : typeof post.body === 'string'
      ? post.body
      : ''
  const userIdNum = Number(post.userId) || 0
  const budget = Number(post.budget)
  const progress = Number(post.progress)
  const team = Number(post.team)
  const hasEditableProjectData = post.client !== undefined || post.category !== undefined


  return {
    id: String(post.id),
    apiId: post.id,
    name: hasEditableProjectData ? rawTitle : rawTitle.replace(/\b\w/g, (letter) => letter.toUpperCase()),
    client: post.client || clients[(userIdNum + index) % clients.length],
    category: post.category || categories[index % categories.length],
    status,
    dueDate: post.dueDate || futureDate(8 + ((index * 7) % 70)),
    startDate: post.startDate || post.beginDate || futureDate(-((index * 3) % 30)),
    budget: Number.isFinite(budget) ? budget : 4200 + ((index * 1375) % 18000),
    description: rawBody,
    progress: Number.isFinite(progress) ? progress : defaultProgress,
    team: Number.isFinite(team) ? team : 2 + (index % 4),
    teamName: post.teamName || `Team ${(index % 5) + 1}`,
  }
}

function toPost(project) {
  return {
    title: project.name,
    body: project.description,
    description: project.description,
    userId: 1,
    client: project.client,
    category: project.category,
    status: project.status,
    startDate: project.startDate,
    dueDate: project.dueDate,
    budget: project.budget,
    progress: project.progress,
    team: project.team,
    teamName: project.teamName,
  }
}

export async function fetchProjects() {
  const posts = await request(`${API_URL}?page=1&limit=24`)
  if (!Array.isArray(posts)) {
    throw new Error(
      'Server mengirim format daftar proyek yang tidak valid.\n' +
      'Cara memperbaiki: periksa konfigurasi resource API proyek, lalu muat ulang halaman.',
    )
  }
  return posts.map(fromPost)
}

async function createProjectRecord(project) {
  const result = await request(API_URL, {
    method: 'POST',
    body: JSON.stringify(toPost(project)),
  })

  if (!result || result.id === null || result.id === undefined) {
    throw new Error(
      'Server tidak mengembalikan ID proyek setelah menyimpan data.\n' +
      'Cara memperbaiki: periksa respons API sebelum mencoba menyimpan ulang agar proyek tidak terduplikasi.',
    )
  }

  return {
    ...project,
    id: String(result.id),
    apiId: result.id,
    progress: project.status === 'Completed' ? 100 : 0,
    team: 2,
  }
}

export async function createProject(project) {
  return createProjectRecord(project)
}

export async function updateProject(project) {
  const targetId = getProjectApiId(project)
  try {
    await request(`${API_URL}/${targetId}`, {
      method: 'PUT',
      body: JSON.stringify(toPost(project)),
    })
  } catch (error) {
    if (error instanceof ApiRequestError && error.status === 404) {
      return createProjectRecord(project)
    }
    throw error
  }

  return {
    ...project,
    progress: project.status === 'Completed'
      ? 100
      : project.progress === 100
        ? 82
        : project.progress,
  }
}

export async function deleteProject(project) {
  const targetId = getProjectApiId(project)
  try {
    await request(`${API_URL}/${targetId}`, {
      method: 'DELETE',
    })
  } catch (error) {
    if (error instanceof ApiRequestError && error.status === 404) return
    throw error
  }
}
