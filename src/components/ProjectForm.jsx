import { STATUSES, TEAMS } from '../hooks/projectConstants.js'
import { useProjectForm } from '../hooks/useProjectForm.js'
import { labelCategory, labelTeam, labelStatus } from '../utils/projectLabels.js'
import Icon from './Icon.jsx'

const categories = ['Brand identity', 'Web design', 'Product design', 'Marketing']

export default function ProjectForm({ project, onSave, onClose }) {
  const { form, saving, error, updateField, submit } = useProjectForm({
    project,
    onSave,
    onClose,
  })

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) onClose()
      }}
    >
      <section
        className="project-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="form-title"
      >
        <div className="modal-heading">
          <div>
            <span className="eyebrow">{project ? 'DETAIL PROYEK' : 'PROYEK BARU DI RUANG KERJA'}</span>
            <h2 id="form-title">{project ? 'Ubah proyek' : 'Buat proyek'}</h2>
          </div>
          <button
            className="icon-button"
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            disabled={saving}
          >
            <Icon name="close" />
          </button>
        </div>

        <form onSubmit={submit}>
          <label className="form-field">
            <span>Nama proyek</span>
            <input
              name="name"
              value={form.name}
              onChange={updateField}
              required
              maxLength={90}
              placeholder="Masukkan nama proyek"
              autoFocus
            />
          </label>

          <div className="form-grid">
            <label className="form-field">
              <span>Klien</span>
              <input
                name="client"
                value={form.client}
                onChange={updateField}
                required
                maxLength={60}
                placeholder="Masukkan nama klien atau perusahaan"
              />
            </label>
            <label className="form-field">
              <span>Kategori</span>
              <select name="category" value={form.category} onChange={updateField}>
                {categories.map((category) => (
                  <option key={category} value={category}>{labelCategory(category)}</option>
                ))}
              </select>
            </label>
          </div>

          <div className="form-grid">
            <label className="form-field">
              <span>Status</span>
              <select name="status" value={form.status} onChange={updateField}>
                {STATUSES.map((status) => (
                  <option key={status} value={status}>{labelStatus(status)}</option>
                ))}
              </select>
            </label>
            <label className="form-field">
              <span>Tanggal mulai</span>
              <input
                type="date"
                name="startDate"
                value={form.startDate}
                onChange={updateField}
                required
              />
            </label>
            <label className="form-field">
              <span>Tenggat waktu</span>
              <input
                type="date"
                name="dueDate"
                value={form.dueDate}
                onChange={updateField}
                min={form.startDate || undefined}
                required
              />
            </label>
            <label className="form-field">
              <span>Tim</span>
              <select name="teamName" value={form.teamName} onChange={updateField}>
                {TEAMS.map((team) => (
                  <option key={team} value={team}>{labelTeam(team)}</option>
                ))}
              </select>
            </label>
          </div>

          <label className="form-field">
            <span>Anggaran</span>
            <div className="input-prefix">
              <span>Rp</span>
              <input
                type="number"
                min="0"
                name="budget"
                value={form.budget}
                onChange={updateField}
                placeholder="0"
              />
            </div>
          </label>

          <label className="form-field">
            <span>Deskripsi</span>
            <textarea
              name="description"
              rows="3"
              value={form.description}
              onChange={updateField}
              maxLength={500}
              placeholder="Jelaskan pekerjaan proyek ini"
            />
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}

          <div className="modal-actions">
            <button
              type="button"
              className="button button-secondary"
              onClick={onClose}
              disabled={saving}
            >
              Batal
            </button>
            <button type="submit" className="button button-primary" disabled={saving}>
              {saving ? 'Menyimpan…' : project ? 'Simpan perubahan' : 'Buat proyek'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
