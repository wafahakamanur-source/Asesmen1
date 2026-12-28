import { ApiRequestError, request } from './projectApiHttp.js'
import { fromApiProject, toApiProject } from './projectMapper.js'

const BASE_URL = 'https://6b2a0c2f9778255df6343bb7.mockapi.io'
const RESOURCE_NAME = 'users'
const API_URL = `${BASE_URL}/${RESOURCE_NAME}`

function getProjectApiId(project) {
  const id = project.apiId ?? (
    String(project.id).startsWith('local-') ? null : project.id
  )

  if (id === null || id === undefined || String(id).trim() === '') {
    throw new Error(
      'ID proyek tidak tersedia sehingga perubahan tidak dapat dikirim ke server.\n' +
      'Cara memperbaiki: muat ulang halaman untuk menyegarkan data proyek, lalu coba lagi.',
    )
  }

  return id
}

async function createProjectRecord(project) {
  const result = await request(API_URL, {
    method: 'POST',
    body: JSON.stringify(toApiProject(project)),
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

export async function fetchProjects() {
  const posts = await request(`${API_URL}?page=1&limit=24`)

  if (!Array.isArray(posts)) {
    throw new Error(
      'Server mengirim format daftar proyek yang tidak valid.\n' +
      'Cara memperbaiki: periksa konfigurasi resource API proyek, lalu muat ulang halaman.',
    )
  }

  return posts.map(fromApiProject)
}

export function createProject(project) {
  return createProjectRecord(project)
}

export async function updateProject(project) {
  const targetId = getProjectApiId(project)

  try {
    await request(`${API_URL}/${targetId}`, {
      method: 'PUT',
      body: JSON.stringify(toApiProject(project)),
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
