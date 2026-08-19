import React, { useEffect, useState } from 'react';
import './App.css';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Footer from './components/Footer';

import Dashboard from './pages/Dashboard';
import GISMapPage from './pages/GISMapPage';
import ProjectList from './pages/ProjectList';
import ProjectDetail from './pages/ProjectDetail';
import Simulation from './pages/Simulation';
import Analytics from './pages/Analytics';
import FieldUpdate from './pages/FieldUpdate';
import AlertsPage from './pages/AlertsPage';
import Contractors from './pages/Contractors';
import AIAssistant from './pages/AIAssistant';
import AuthPage from './pages/AuthPage';
import { AuthProvider } from './contexts/AuthContext';

export default function App() {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [authPage, setAuthPage] = useState(null);
  const [theme, setTheme] = useState(() => localStorage.getItem('infrasight_theme') || 'light');
  const [selectedProject, setSelectedProject] = useState(null);
  const [role, setRole] = useState('ADMIN');
  const [isOfflineMode, setIsOfflineMode] = useState(false);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('infrasight_theme', theme);
  }, [theme]);

  function handleNavigateToProject(proj) {
    setSelectedProject(proj);
    setCurrentPage('project_detail');
  }

  function handleOpenSimulation(proj) {
    setSelectedProject(proj);
    setCurrentPage('simulation');
  }

  if (authPage) {
    return <AuthProvider><AuthPage mode={authPage} onModeChange={setAuthPage} onComplete={() => setAuthPage(null)} /></AuthProvider>;
  }

  return (
    <AuthProvider>
      <div className="app-shell">
        <Navbar
          role={role}
          setRole={setRole}
          isOfflineMode={isOfflineMode}
          setIsOfflineMode={setIsOfflineMode}
          theme={theme}
          onToggleTheme={() => setTheme(current => current === 'light' ? 'dark' : 'light')}
          onOpenAuth={setAuthPage}
        />
        <div className="app-layout">
          <Sidebar currentPage={currentPage} setCurrentPage={setCurrentPage} role={role} />
          <main className="app-main">
            <div className="app-content">
              {currentPage === 'dashboard' && <Dashboard onNavigateToProject={handleNavigateToProject} onNavigateToPage={setCurrentPage} />}
              {currentPage === 'map' && <GISMapPage onNavigateToProject={handleNavigateToProject} />}
              {currentPage === 'projects' && <ProjectList onNavigateToProject={handleNavigateToProject} />}
              {currentPage === 'project_detail' && <ProjectDetail project={selectedProject} onBack={() => setCurrentPage('projects')} onOpenSimulation={handleOpenSimulation} />}
              {currentPage === 'simulation' && <Simulation initialProject={selectedProject} />}
              {currentPage === 'analytics' && <Analytics />}
              {currentPage === 'field-update' && <FieldUpdate isOfflineMode={isOfflineMode} setIsOfflineMode={setIsOfflineMode} onUpdateSubmitted={() => { }} />}
              {currentPage === 'alerts' && <AlertsPage onNavigateToProject={handleNavigateToProject} />}
              {currentPage === 'contractors' && <Contractors />}
              {currentPage === 'ai-assistant' && <AIAssistant onNavigateToProject={handleNavigateToProject} />}
            </div>
            <Footer />
          </main>
        </div>
      </div>
    </AuthProvider>
  );
}
