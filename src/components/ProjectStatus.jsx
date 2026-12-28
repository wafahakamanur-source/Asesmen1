import { statusClass } from '../hooks/projectConstants.js'
import { labelStatus } from '../utils/projectLabels.js'

export function StatusBadge({ status }) {
  return (
    <span className={`status-badge ${statusClass[status] ?? 'planning'}`}>
      <span className="status-dot" />
      {labelStatus(status)}
    </span>
  )
}

export function LoadingState() {
  return (
    <div className="state-card">
      <span className="spinner" />
      <strong>Memuat proyek</strong>
      <p>Mohon tunggu sebentar selagi data dimuat.</p>
    </div>
  )
}
