import { Link } from 'react-router-dom'
import ProjectForm from '../components/ProjectForm.jsx'
import Icon from '../components/Icon.jsx'
import PageHeader from '../components/PageHeader.jsx'
import { LoadingState, StatusBadge } from '../components/ProjectStatus.jsx'
import { formatDate } from '../utils/date.js'
import { labelCategory, labelTeam } from '../utils/projectLabels.js'

export default function ProjectDetailsPageView({
  isDark,
  onToggleTheme,
  page,
}) {
  const {
    project,
    loading,
    loadError,
    showForm,
    setShowForm,
    error,
    removing,
    handleDelete,
    handleSave,
  } = page

  if (loading) {
    return <div className="page-wrap"><LoadingState /></div>
  }

  if (loadError) {
    return (
      <div className="page-wrap">
        <div className="state-card error-state" role="alert">
          <strong>Proyek tidak dapat dimuat</strong>
          <p>{loadError}</p>
        </div>
      </div>
    )
  }

  if (!project) {
    return (
      <div className="page-wrap">
        <div className="state-card">
          <strong>Proyek tidak ditemukan</strong>
          <p>Proyek ini mungkin sudah dihapus dari ruang kerja.</p>
          <Link className="button button-primary" to="/projects">Kembali ke proyek</Link>
        </div>
      </div>
    )
  }

  return (
    <>
      <PageHeader
        breadcrumb={
          <>
            <Link to="/projects">Proyek</Link>
            <span className="breadcrumb-slash">/</span>
            <strong>{project.name}</strong>
          </>
        }
        isDark={isDark}
        onToggleTheme={onToggleTheme}
      />
      <div className="page-wrap detail-page">
        <Link to="/projects" className="button button-secondary">
          <Icon name="back" size={16} />
          Kembali ke daftar proyek
        </Link>
        <section className="detail-heading">
          <div className={`detail-project-mark color-${project.name.charCodeAt(0) % 5}`}>
            {project.name.slice(0, 1)}
          </div>
          <div className="detail-title">
            <div className="detail-title-row">
              <h1>{project.name}</h1>
              <StatusBadge status={project.status} />
            </div>
            <p>{project.client} <span>·</span> {labelCategory(project.category)}</p>
          </div>
          <div className="detail-actions">
            <button
              className="button button-secondary"
              type="button"
              onClick={handleDelete}
              disabled={removing}
            >
              {removing ? 'Menghapus…' : 'Hapus'}
            </button>
            <button
              className="button button-primary"
              type="button"
              onClick={() => setShowForm(true)}
            >
              Ubah proyek
            </button>
          </div>
        </section>
        {error && <p className="inline-error" role="alert">{error}</p>}

        <div className="detail-grid">
          <section className="detail-card detail-overview">
            <div className="detail-card-heading">
              <div>
                <span className="eyebrow">RINGKASAN</span>
                <h2>Ringkasan proyek</h2>
              </div>
              <button className="icon-button" type="button" aria-label="Opsi proyek lainnya">
                <Icon name="dots" />
              </button>
            </div>
            <p className="detail-description">
              {project.description || 'Belum ada deskripsi untuk proyek ini.'}
            </p>
            <div className="detail-progress-row">
              <span>Progres keseluruhan</span>
              <strong>{Math.min(100, Math.max(0, Number(project.progress) || 0))}%</strong>
            </div>
            <div className="detail-progress-track">
              <span style={{ width: `${Math.min(100, Math.max(0, Number(project.progress) || 0))}%` }} />
            </div>
            <div className="detail-meta">
              <div>
                <span className="meta-icon meta-calendar"><Icon name="calendar" size={17} /></span>
                <span>
                  <small>Tanggal mulai</small>
                  <strong>{formatDate(project.startDate || project.beginDate)}</strong>
                </span>
              </div>
              <div>
                <span className="meta-icon meta-calendar"><Icon name="calendar" size={17} /></span>
                <span>
                  <small>Tenggat waktu</small>
                  <strong>{formatDate(project.dueDate)}</strong>
                </span>
              </div>
              <div>
                <span className="meta-icon meta-budget"><Icon name="dollar" size={17} /></span>
                <span>
                  <small>Anggaran proyek</small>
                  <strong>Rp {Number(project.budget || 0).toLocaleString('id-ID')}</strong>
                </span>
              </div>
              <div>
                <span className="meta-icon meta-team"><Icon name="users" size={17} /></span>
                <span>
                  <small>Tim</small>
                  <strong>{labelTeam(project.teamName)}</strong>
                </span>
              </div>
            </div>
          </section>
        </div>
        <div className="detail-footer">
          <span><Icon name="clock" size={15} /> Baru saja diperbarui</span>
          <span>ID proyek <strong>#{project.id}</strong></span>
        </div>
      </div>
      {showForm && (
        <ProjectForm
          project={project}
          onSave={handleSave}
          onClose={() => setShowForm(false)}
        />
      )}
    </>
  )
}
