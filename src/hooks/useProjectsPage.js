import { useMemo, useState } from 'react'
import { ALL_PROJECTS, PROJECT_PAGE_SIZE } from './projectConstants.js'
import { useProjects } from './useProjects.js'
import { getErrorDetails } from '../utils/projectErrors.js'

function matchesSearch(project, query) {
  if (!query) return true

  return [project.name, project.client, project.category].some((value) =>
    String(value || '').toLowerCase().includes(query),
  )
}

function compareProjects(left, right) {
  if (typeof left === 'number' && typeof right === 'number') {
    return left - right
  }

  return String(left || '').localeCompare(String(right || ''), 'id')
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
  const [statusFilter, setStatusFilter] = useState(ALL_PROJECTS)
  const [sortBy, setSortBy] = useState('dueDate')
  const [sortDirection, setSortDirection] = useState('asc')
  const [page, setPage] = useState(1)
  const [showForm, setShowForm] = useState(false)
  const [editTarget, setEditTarget] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleteError, setDeleteError] = useState('')
  const [deleting, setDeleting] = useState(false)

  const filteredProjects = useMemo(() => {
    const query = search.trim().toLowerCase()

    return projects
      .filter((project) => (
        statusFilter === ALL_PROJECTS || project.status === statusFilter
      ))
      .filter((project) => matchesSearch(project, query))
      .sort((a, b) => {
        const comparison = compareProjects(a[sortBy], b[sortBy])
        return sortDirection === 'asc' ? comparison : -comparison
      })
  }, [projects, search, statusFilter, sortBy, sortDirection])

  const pageCount = Math.max(
    1,
    Math.ceil(filteredProjects.length / PROJECT_PAGE_SIZE),
  )
  const currentPage = Math.min(page, pageCount)
  const visibleProjects = filteredProjects.slice(
    (currentPage - 1) * PROJECT_PAGE_SIZE,
    currentPage * PROJECT_PAGE_SIZE,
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
    setStatusFilter(ALL_PROJECTS)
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
    pageSize: PROJECT_PAGE_SIZE,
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
