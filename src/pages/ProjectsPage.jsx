import { STATUSES, useProjectsPage } from '../hooks/projectHooks.js'
import ProjectsPageView from './ProjectsPageView.jsx'

export default function ProjectsPage(props) {
  const page = useProjectsPage()

  return (
    <ProjectsPageView
      {...props}
      page={page}
      statuses={STATUSES}
    />
  )
}
