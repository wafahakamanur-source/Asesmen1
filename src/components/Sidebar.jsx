import { Link, NavLink } from 'react-router-dom'
import { useProjects } from '../hooks/projectHooks.js'
import Icon from './Icon.jsx'

export default function Sidebar() {
  const { projects } = useProjects()

  return (
    <aside className="sidebar">
      <Link to="/projects" className="brand" aria-label="Beranda Mosaic">
        <span className="brand-mark"><span /><span /><span /><span /></span>
        <span>mosaic</span>
      </Link>
      <span className="nav-label">RUANG KERJA</span>
      <nav className="side-nav" aria-label="Navigasi utama">
        <NavLink to="/projects" className="nav-item">
          <Icon name="layers" />
          <span>Proyek</span>
          <span className="nav-count">{projects.length}</span>
        </NavLink>
      </nav>
      <div className="sidebar-footer">
        <div className="profile">
          <div className="profile-avatar">AM</div>
          <div className="profile-copy">
            <strong>Alex Morgan</strong>
            <span>alex@studionorth.co</span>
          </div>
          <Icon name="dots" size={17} />
        </div>
      </div>
    </aside>
  )
}
