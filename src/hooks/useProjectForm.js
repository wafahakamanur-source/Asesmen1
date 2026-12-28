import { useState } from 'react'
import { DEFAULT_CATEGORY, TEAMS } from './projectConstants.js'
import { getErrorDetails } from '../utils/projectErrors.js'

function createInitialForm(project) {
  if (project) {
    return { ...project, teamName: project.teamName || TEAMS[0] }
  }

  const today = new Date().toISOString().slice(0, 10)

  return {
    name: '',
    client: '',
    category: DEFAULT_CATEGORY,
    status: 'Planning',
    dueDate: today,
    startDate: today,
    budget: '',
    description: '',
    teamName: TEAMS[0],
  }
}

export function useProjectForm({ project, onSave, onClose }) {
  const [form, setForm] = useState(() => createInitialForm(project))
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
