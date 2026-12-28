import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useProjects } from './useProjects.js'
import { getErrorDetails } from '../utils/projectErrors.js'

export function useProjectDetails() {
  const { projectId } = useParams()
  const navigate = useNavigate()
  const {
    projects,
    loading,
    loadError,
    saveProject,
    removeProject,
  } = useProjects()
  const [showForm, setShowForm] = useState(false)
  const [error, setError] = useState('')
  const [removing, setRemoving] = useState(false)

  const project = projects.find((item) => item.id === projectId)

  async function handleDelete() {
    if (
      !project
      || !window.confirm(`Hapus "${project.name}"? Tindakan ini tidak dapat dibatalkan.`)
    ) {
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
