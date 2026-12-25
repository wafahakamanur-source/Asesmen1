import {
  createContext,
  createElement,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  createProject,
  deleteProject,
  fetchProjects,
  updateProject,
} from '../services/projectApi.js'

export const STATUSES = ['In progress', 'Planning', 'Completed', 'On hold']
export const TEAMS = ['Team 1', 'Team 2', 'Team 3', 'Team 4', 'Team 5']
export const statusClass = {
  'In progress': 'progress',
  Planning: 'planning',
  Completed: 'completed',
  'On hold': 'on-hold',
}

const ProjectsContext = createContext(null)

export function getErrorDetails(error) {
  const message = error instanceof Error ? error.message : String(error)
  return message.includes('Cara memperbaiki:')
    ? message
    : `Terjadi kesalahan: ${message}\nCara memperbaiki: muat ulang halaman dan coba lagi. Jika masih gagal, hubungi pengelola aplikasi.`
}

export function ProjectsProvider({ children }) {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [notification, setNotification] = useState(null)

  function notify(message, type = 'success') {
    setNotification({ message, type })
  }

  useEffect(() => {
    if (!notification) return undefined

    const timeout = window.setTimeout(
      () => setNotification(null),
      notification.type === 'error' ? 10000 : 3500,
    )
    return () => window.clearTimeout(timeout)
  }, [notification])

  useEffect(() => {
    let active = true

    fetchProjects()
      .then((data) => {
        if (active) setProjects(data)
      })
      .catch((error) => {
        if (active) setLoadError(getErrorDetails(error))
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  async function addProject(project) {
    try {
      const savedProject = await createProject(project)
      setProjects((current) => [savedProject, ...current])
      notify('Proyek berhasil dibuat.')
    } catch (error) {
      notify(getErrorDetails(error), 'error')
      throw error
    }
  }

  async function saveProject(project) {
    try {
      const savedProject = await updateProject(project)
      setProjects((current) =>
        current.map((item) => (item.id === project.id ? savedProject : item)),
      )
      notify(
        savedProject.id === project.id
          ? 'Proyek berhasil diperbarui.'
          : 'Proyek berhasil diperbarui dan dipulihkan.',
      )
      return savedProject
    } catch (error) {
      notify(getErrorDetails(error), 'error')
      throw error
    }
  }

  async function removeProject(project) {
    try {
      await deleteProject(project)
      setProjects((current) => current.filter((item) => item.id !== project.id))
      notify('Proyek berhasil dihapus.')
    } catch (error) {
      notify(getErrorDetails(error), 'error')
      throw error
    }
  }

  const value = {
    projects,
    loading,
    loadError,
    notification,
    setNotification,
    addProject,
    saveProject,
    removeProject,
  }

  return createElement(ProjectsContext.Provider, { value }, children)
}

export function useProjects() {
  const value = useContext(ProjectsContext)
  if (!value) throw new Error('useProjects must be used within ProjectsProvider')
  return value
}

export function useProjectForm({ project, onSave, onClose }) {
  const [form, setForm] = useState(() => project
    ? { ...project, teamName: project.teamName || TEAMS[0] }
    : {
      name: '',
      client: '',
      category: 'Brand identity',
      status: 'Planning',
      dueDate: new Date().toISOString().slice(0, 10),
      startDate: new Date().toISOString().slice(0, 10),
      budget: '',
      description: '',
      teamName: TEAMS[0],
    })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  async function submit(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    if (form.dueDate && form.startDate && form.dueDate < form.startDate) {
      setSaving(false)
      setError(getErrorDetails(new Error(
        'Tenggat waktu tidak boleh lebih awal dari tanggal mulai.\nCara memperbaiki: pilih tenggat waktu yang sama atau setelah tanggal mulai.',
      )))
      return
    }
    try {
      await onSave({ ...form, budget: Number(form.budget) || 0 })
      onClose()
    } catch (saveError) {
      setError(getErrorDetails(saveError))
    } finally {
      setSaving(false)
    }
  }

  return { form, saving, error, updateField, submit }
}

export function useProjectsPage() {
  const {
    projects,
    loading,
    loadError,
    addProject,
    saveProject,
    removeProject,
  } = useProjects()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All projects')
  const [sortBy, setSortBy] = useState('dueDate')
  const [sortDirection, setSortDirection] = useState('asc')
  const [page, setPage] = useState(1)
  const [showForm, setShowForm] = useState(false)
  const [editTarget, setEditTarget] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleteError, setDeleteError] = useState('')
  const [deleting, setDeleting] = useState(false)
  const pageSize = 5

  const filteredProjects = useMemo(() => {
    const query = search.trim().toLowerCase()

    return projects
      .filter((project) => statusFilter === 'All projects' || project.status === statusFilter)
      .filter((project) => (
        !query
        || [project.name, project.client, project.category]
          .some((value) => String(value || '').toLowerCase().includes(query))
      ))
      .sort((a, b) => {
        const left = a[sortBy]
        const right = b[sortBy]
        const comparison = typeof left === 'number' && typeof right === 'number'
          ? left - right
          : String(left || '').localeCompare(String(right || ''), 'id')
        return sortDirection === 'asc' ? comparison : -comparison
      })
  }, [projects, search, statusFilter, sortBy, sortDirection])

  const pageCount = Math.max(1, Math.ceil(filteredProjects.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const visibleProjects = filteredProjects.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  )

  function changeSearch(event) {
    setSearch(event.target.value)
    setPage(1)
  }

  function changeStatusFilter(event) {
    setStatusFilter(event.target.value)
    setPage(1)
  }

  function changeSortBy(event) {
    setSortBy(event.target.value)
  }

  function goToPage(nextPage) {
    setPage(Math.max(1, Math.min(pageCount, nextPage)))
  }

  function clearFilters() {
    setSearch('')
    setStatusFilter('All projects')
    setPage(1)
  }

  function toggleSortDirection() {
    setSortDirection((direction) => (direction === 'asc' ? 'desc' : 'asc'))
  }

  async function confirmDelete() {
    if (!deleteTarget) return

    setDeleting(true)
    setDeleteError('')
    try {
      await removeProject(deleteTarget)
      setDeleteTarget(null)
    } catch (error) {
      setDeleteError(getErrorDetails(error))
    } finally {
      setDeleting(false)
    }
  }

  return {
    projects,
    loading,
    loadError,
    addProject,
    saveProject,
    search,
    statusFilter,
    sortBy,
    sortDirection,
    pageSize,
    pageCount,
    currentPage,
    filteredProjects,
    visibleProjects,
    showForm,
    setShowForm,
    editTarget,
    setEditTarget,
    deleteTarget,
    setDeleteTarget,
    deleteError,
    deleting,
    changeSearch,
    changeStatusFilter,
    changeSortBy,
    goToPage,
    clearFilters,
    toggleSortDirection,
    confirmDelete,
  }
}

export function useProjectDetails() {
  const { projectId } = useParams()
  const navigate = useNavigate()
  const { projects, loading, loadError, saveProject, removeProject } = useProjects()
  const [showForm, setShowForm] = useState(false)
  const [error, setError] = useState('')
  const [removing, setRemoving] = useState(false)
  const project = projects.find((item) => item.id === projectId)

  async function handleDelete() {
    if (!project || !window.confirm(`Hapus "${project.name}"? Tindakan ini tidak dapat dibatalkan.`)) {
      return
    }

    setRemoving(true)
    setError('')
    try {
      await removeProject(project)
      navigate('/projects')
    } catch (deleteError) {
      setError(getErrorDetails(deleteError))
      setRemoving(false)
    }
  }

  async function handleSave(updatedProject) {
    const savedProject = await saveProject(updatedProject)
    if (savedProject.id !== projectId) {
      navigate(`/projects/${savedProject.id}`, { replace: true })
    }
  }

  return {
    project,
    loading,
    loadError,
    showForm,
    setShowForm,
    error,
    removing,
    handleDelete,
    handleSave,
  }
}
