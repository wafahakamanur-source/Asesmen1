import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './layouts/AppLayout.jsx'
import { ProjectsProvider } from './hooks/projectHooks.js'
import ProjectDetailsPage from './pages/ProjectDetailsPage.jsx'
import ProjectsPage from './pages/ProjectsPage.jsx'

function App() {
  return (
    <BrowserRouter>
      <ProjectsProvider>
        <AppLayout>
          {({ isDark, onToggleTheme }) => (
            <Routes>
              <Route path="/" element={<Navigate to="/projects" replace />} />
              <Route
                path="/projects"
                element={<ProjectsPage isDark={isDark} onToggleTheme={onToggleTheme} />}
              />
              <Route
                path="/projects/:projectId"
                element={<ProjectDetailsPage isDark={isDark} onToggleTheme={onToggleTheme} />}
              />
              <Route path="*" element={<Navigate to="/projects" replace />} />
            </Routes>
          )}
        </AppLayout>
      </ProjectsProvider>
    </BrowserRouter>
  )
}

export default App
