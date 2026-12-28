import { STATUSES } from '../hooks/projectConstants.js'
import { useProjectsPage } from '../hooks/useProjectsPage.js'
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
