import React, { useState } from 'react';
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

export default function App() {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [selectedProject, setSelectedProject] = useState(null);
  const [role, setRole] = useState('ADMIN');
  const [isOfflineMode, setIsOfflineMode] = useState(false);

  function handleNavigateToProject(proj) {
    setSelectedProject(proj);
    setCurrentPage('project_detail');
  }

  function handleOpenSimulation(proj) {
    setSelectedProject(proj);
    setCurrentPage('simulation');
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#0b0f19', color: '#f3f4f6', display: 'flex', flexDirection: 'column' }}>
      
      {/* Top Government Executive Header Navbar */}
      <Navbar 
        role={role} 
        setRole={setRole} 
        isOfflineMode={isOfflineMode} 
        setIsOfflineMode={setIsOfflineMode} 
      />

      <div style={{ display: 'flex', flex: 1 }}>
        {/* Left Sidebar Navigation */}
        <Sidebar 
          currentPage={currentPage} 
          setCurrentPage={setCurrentPage} 
          role={role}
        />

        {/* Main Content View Container */}
        <main style={{ flex: 1, padding: '1.5rem', overflowY: 'auto', maxHeight: 'calc(100vh - 65px)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            {currentPage === 'dashboard' && (
              <Dashboard 
                onNavigateToProject={handleNavigateToProject}
                onNavigateToPage={setCurrentPage}
              />
            )}

            {currentPage === 'map' && (
              <GISMapPage 
                onNavigateToProject={handleNavigateToProject}
              />
            )}

            {currentPage === 'projects' && (
              <ProjectList 
                onNavigateToProject={handleNavigateToProject}
              />
            )}

            {currentPage === 'project_detail' && (
              <ProjectDetail 
                project={selectedProject}
                onBack={() => setCurrentPage('projects')}
                onOpenSimulation={handleOpenSimulation}
              />
            )}

            {currentPage === 'simulation' && (
              <Simulation 
                initialProject={selectedProject}
              />
            )}

            {currentPage === 'analytics' && (
              <Analytics />
            )}

            {currentPage === 'field-update' && (
              <FieldUpdate 
                isOfflineMode={isOfflineMode}
                setIsOfflineMode={setIsOfflineMode}
                onUpdateSubmitted={() => {}}
              />
            )}

            {currentPage === 'alerts' && (
              <AlertsPage 
                onNavigateToProject={handleNavigateToProject}
              />
            )}

            {currentPage === 'contractors' && (
              <Contractors />
            )}

            {currentPage === 'ai-assistant' && (
              <AIAssistant 
                onNavigateToProject={handleNavigateToProject}
              />
            )}
          </div>

          {/* Footer Component with Copyrights, About, Address & Phone Numbers */}
          <Footer />
        </main>
      </div>

    </div>
  );
}
