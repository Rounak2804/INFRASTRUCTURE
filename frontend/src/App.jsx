import React, { useEffect, useState } from 'react';
import './App.css';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Footer from './components/Footer';

import Dashboard from './pages/Dashboard';
import DatabasePage from './pages/DatabasePage';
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
import { AuthProvider, useAuth } from './contexts/AuthContext';

function AuthenticatedApp() {
  const { user, logout } = useAuth();
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [authPage, setAuthPage] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null);
  const role = user?.role || 'OFFICER';
  const [isOfflineMode, setIsOfflineMode] = useState(() => !navigator.onLine);

  useEffect(() => {
    // Keep browser-owned connectivity state synchronized with the shell.
    function handleOnline() {
      setIsOfflineMode(false);
    }

    function handleOffline() {
      setIsOfflineMode(true);
    }

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);


  function handleNavigateToProject(proj) {
    setSelectedProject(proj);
    setCurrentPage('project_detail');
  }

  function handleOpenSimulation(proj) {
    setSelectedProject(proj);
    setCurrentPage('simulation');
  }

  if (!user || authPage) {
    return <AuthPage mode={authPage || 'login'} onModeChange={setAuthPage} onComplete={() => setAuthPage(null)} />;
  }

  return (
    <div className="app-shell">
      <Navbar
        role={role}
        isOfflineMode={isOfflineMode}
        setIsOfflineMode={setIsOfflineMode}
        onOpenAuth={setAuthPage}
        user={user}
        onLogout={logout}
      />
      <div className="app-layout">
        <Sidebar currentPage={currentPage} setCurrentPage={setCurrentPage} role={role} />
        <main className="app-main">
          <div className="app-content">
            {currentPage === 'dashboard' && <Dashboard onNavigateToProject={handleNavigateToProject} onNavigateToPage={setCurrentPage} />}
            {currentPage === 'database' && <DatabasePage />}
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
  );
}

export default function App() {
  return <AuthProvider><AuthenticatedApp /></AuthProvider>;
}
