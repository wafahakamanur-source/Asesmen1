import { useProjectDetails } from '../hooks/useProjectDetails.js'
import ProjectDetailsPageView from './ProjectDetailsPageView.jsx'

export default function ProjectDetailsPage(props) {
  const page = useProjectDetails()

  return <ProjectDetailsPageView {...props} page={page} />
}
