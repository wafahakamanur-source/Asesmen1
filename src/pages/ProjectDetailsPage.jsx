import { useProjectDetails } from '../hooks/projectHooks.js'
import ProjectDetailsPageView from './ProjectDetailsPageView.jsx'

export default function ProjectDetailsPage(props) {
  const page = useProjectDetails()

  return <ProjectDetailsPageView {...props} page={page} />
}
