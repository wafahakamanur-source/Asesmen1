import { Link } from 'react-router-dom'
import ProjectForm from '../components/ProjectForm.jsx'
import Icon from '../components/Icon.jsx'
import PageHeader from '../components/PageHeader.jsx'
import { LoadingState, StatusBadge } from '../components/ProjectStatus.jsx'
import { formatDate } from '../utils/date.js'
import {
  labelCategory,
  labelStatus,
  labelTeam,
} from '../utils/projectLabels.js'

export default function ProjectsPageView({ isDark, onToggleTheme, statuses, page }) {
  const {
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
  } = page

  return (
    <>
      <PageHeader
        breadcrumb={<><span>Ruang kerja</span><span className="breadcrumb-slash">/</span><strong>Proyek</strong></>}
        isDark={isDark}
        onToggleTheme={onToggleTheme}
      />
      <div className="page-wrap">
        <section className="page-heading">
          <div>
            <div className="heading-kicker">
              <span className="kicker-line" />
              SEMUA PEKERJAAN DALAM SATU TEMPAT
            </div>
            <h1>Proyek <span className="heading-count">{projects.length}</span></h1>
            <p className="page-subtitle">Atur ide-ide besarmu dengan lebih mudah.</p>
          </div>
        </section>

        {loadError ? (
          <div className="state-card error-state" role="alert">
            <strong>Proyek tidak dapat dimuat</strong>
            <p>{loadError}</p>
            <button
              className="button button-secondary"
              type="button"
              onClick={() => window.location.reload()}
            >
              Coba lagi
            </button>
          </div>
        ) : loading ? (
          <LoadingState />
        ) : (
          <section className="projects-section">
            <div className="section-title-row">
              <div><h2>Semua proyek</h2></div>
              <button className="text-button" type="button" onClick={() => setShowForm(true)}>
                + Tambah proyek
              </button>
            </div>
            <div className="project-toolbar">
              <label className="search-field">
                <Icon name="search" size={17} />
                <input
                  aria-label="Cari proyek"
                  placeholder="Cari proyek..."
                  value={search}
                  onChange={changeSearch}
                />
              </label>
              <div className="toolbar-controls">
                <label className="select-control">
                  <span className="sr-only">Saring berdasarkan status</span>
                  <select value={statusFilter} onChange={changeStatusFilter}>
                    <option value="All projects">Semua proyek</option>
                    {statuses.map((status) => (
                      <option key={status} value={status}>{labelStatus(status)}</option>
                    ))}
                  </select>
                  <Icon name="chevron" size={14} />
                </label>
                <label className="select-control sort-select">
                  <span className="sr-only">Urutkan proyek berdasarkan</span>
                  <select value={sortBy} onChange={changeSortBy}>
                    <option value="dueDate">Tenggat waktu</option>
                    <option value="name">Nama</option>
                    <option value="client">Klien</option>
                    <option value="budget">Anggaran</option>
                  </select>
                  <Icon name="chevron" size={14} />
                </label>
                <button
                  className="sort-direction"
                  type="button"
                  onClick={toggleSortDirection}
                  aria-label={sortDirection === 'asc' ? 'Urutkan menurun' : 'Urutkan menaik'}
                  title={sortDirection === 'asc' ? 'Urutkan menurun' : 'Urutkan menaik'}
                >
                  <span className={sortDirection === 'desc' ? 'reverse' : ''}>↕</span>
                </button>
              </div>
            </div>

            {deleteError && <p className="inline-error" role="alert">{deleteError}</p>}
            <div className="table-scroll">
              <table className="projects-table">
                <thead>
                  <tr>
                    <th>NAMA PROYEK</th>
                    <th>STATUS</th>
                    <th>TIM</th>
                    <th>TANGGAL MULAI</th>
                    <th>TENGGAT WAKTU</th>
                    <th>ANGGARAN</th>
                    <th><span className="sr-only">Aksi</span></th>
                  </tr>
                </thead>
                <tbody>
                  {visibleProjects.map((project, index) => (
                    <tr key={project.id}>
                      <td>
                        <div className="project-cell">
                          <span className={`project-color color-${index % 5}`}>
                            {project.name.slice(0, 1)}
                          </span>
                          <span className="project-name-wrap">
                            <Link to={`/projects/${project.id}`} className="project-name">
                              {project.name}
                            </Link>
                            <span className="project-client">
                              {project.client} <span>·</span> {labelCategory(project.category)}
                            </span>
                          </span>
                        </div>
                      </td>
                      <td><StatusBadge status={project.status} /></td>
                      <td><span className="project-team-name">{labelTeam(project.teamName)}</span></td>
                      <td>
                        <span className="due-date">
                          <Icon name="calendar" size={14} />
                          {formatDate(project.startDate || project.beginDate)}
                        </span>
                      </td>
                      <td>
                        <span className="due-date">
                          <Icon name="calendar" size={14} />
                          {formatDate(project.dueDate)}
                        </span>
                      </td>
                      <td className="budget-cell">
                        Rp {Number(project.budget || 0).toLocaleString('id-ID')}
                      </td>
                      <td>
                        <div className="row-actions">
                          <Link
                            to={`/projects/${project.id}`}
                            className="row-action row-action-inspect"
                            aria-label={`Lihat ${project.name}`}
                            title="Lihat proyek"
                          >
                            <Icon name="eye" size={16} />
                          </Link>
                          <button
                            className="row-action row-action-edit"
                            type="button"
                            aria-label={`Ubah ${project.name}`}
                            title="Ubah proyek"
                            onClick={() => setEditTarget(project)}
                          >
                            <Icon name="pencil" size={16} />
                          </button>
                          <button
                            className="row-action row-action-delete"
                            type="button"
                            aria-label={`Hapus ${project.name}`}
                            title="Hapus proyek"
                            onClick={() => setDeleteTarget(project)}
                          >
                            <Icon name="trash" size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {!visibleProjects.length && (
                    <tr>
                      <td colSpan="7">
                        <div className="empty-table">
                          <div className="empty-search"><Icon name="search" size={20} /></div>
                          <strong>Proyek tidak ditemukan</strong>
                          <span>Coba ubah pencarian atau filter.</span>
                          <button type="button" className="text-button" onClick={clearFilters}>
                            Hapus filter
                          </button>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <footer className="table-footer">
              <span>
                Menampilkan{' '}
                <strong>
                  {filteredProjects.length ? (currentPage - 1) * pageSize + 1 : 0}
                  –{Math.min(currentPage * pageSize, filteredProjects.length)}
                </strong>{' '}
                dari <strong>{filteredProjects.length}</strong> proyek
              </span>
              <div className="pagination">
                <button
                  type="button"
                  className="page-button"
                  onClick={() => goToPage(currentPage - 1)}
                  disabled={currentPage === 1}
                >
                  Sebelumnya
                </button>
                {Array.from({ length: pageCount }, (_, index) => index + 1).map((pageNumber) => (
                  <button
                    type="button"
                    key={pageNumber}
                    className={`page-number ${pageNumber === currentPage ? 'selected' : ''}`}
                    onClick={() => goToPage(pageNumber)}
                    aria-current={pageNumber === currentPage ? 'page' : undefined}
                  >
                    {pageNumber}
                  </button>
                ))}
                <button
                  type="button"
                  className="page-button"
                  onClick={() => goToPage(currentPage + 1)}
                  disabled={currentPage === pageCount}
                >
                  Berikutnya
                </button>
              </div>
            </footer>
          </section>
        )}
      </div>

      {showForm && (
        <ProjectForm onSave={addProject} onClose={() => setShowForm(false)} />
      )}
      {editTarget && (
        <ProjectForm
          project={editTarget}
          onSave={saveProject}
          onClose={() => setEditTarget(null)}
        />
      )}
      {deleteTarget && (
        <div
          className="modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !deleting) setDeleteTarget(null)
          }}
        >
          <section className="confirm-modal" role="dialog" aria-modal="true" aria-labelledby="delete-title">
            <div className="delete-icon"><Icon name="close" size={20} /></div>
            <h2 id="delete-title">Hapus proyek ini?</h2>
            <p>
              <strong>{deleteTarget.name}</strong> akan dihapus dari ruang kerja.
              Tindakan ini tidak dapat dibatalkan.
            </p>
            {deleteError && <p className="form-error" role="alert">{deleteError}</p>}
            <div className="modal-actions">
              <button
                type="button"
                className="button button-secondary"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
              >
                Jangan hapus
              </button>
              <button
                type="button"
                className="button button-danger"
                onClick={confirmDelete}
                disabled={deleting}
              >
                {deleting ? 'Menghapus…' : 'Hapus proyek'}
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  )
}
