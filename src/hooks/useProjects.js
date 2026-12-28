import {
  createContext,
  createElement,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import {
  createProject,
  deleteProject,
  fetchProjects,
  updateProject,
} from '../services/projectApi.js'
import { getErrorDetails } from '../utils/projectErrors.js'

const SUCCESS_NOTIFICATION_DURATION = 3500
const ERROR_NOTIFICATION_DURATION = 10000

const ProjectsContext = createContext(null)

export function ProjectsProvider({ children }) {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [notification, setNotification] = useState(null)

  const notify = useCallback((message, type = 'success') => {
    setNotification({ message, type })
  }, [])

  useEffect(() => {
    if (!notification) return undefined

    const duration = notification.type === 'error'
      ? ERROR_NOTIFICATION_DURATION
      : SUCCESS_NOTIFICATION_DURATION
    const timeout = window.setTimeout(() => setNotification(null), duration)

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

  const addProject = useCallback(async (project) => {
    try {
      const savedProject = await createProject(project)
      setProjects((current) => [savedProject, ...current])
      notify('Proyek berhasil dibuat.')
    } catch (error) {
      notify(getErrorDetails(error), 'error')
      throw error
    }
  }, [notify])

  const saveProject = useCallback(async (project) => {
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
  }, [notify])

  const removeProject = useCallback(async (project) => {
    try {
      await deleteProject(project)
      setProjects((current) => current.filter((item) => item.id !== project.id))
      notify('Proyek berhasil dihapus.')
    } catch (error) {
      notify(getErrorDetails(error), 'error')
      throw error
    }
  }, [notify])

  const value = useMemo(() => ({
    projects,
    loading,
    loadError,
    notification,
    setNotification,
    addProject,
    saveProject,
    removeProject,
  }), [
    projects,
    loading,
    loadError,
    notification,
    addProject,
    saveProject,
    removeProject,
  ])

  return createElement(ProjectsContext.Provider, { value }, children)
}

export function useProjects() {
  const value = useContext(ProjectsContext)

  if (!value) {
    throw new Error('useProjects must be used within ProjectsProvider')
  }

  return value
}
