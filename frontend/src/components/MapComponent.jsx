import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';

export default function MapComponent({ projects = [], selectedProject, onSelectProject, height = "100%" }) {
  // Center of Jharkhand (Ranchi)
  const center = [23.3441, 85.3096];

  // Helper to construct custom SVG pin markers
  const createCustomIcon = (status, isSelected) => {
    let color = '#10b981'; // Green
    if (status === 'AT_RISK') color = '#f59e0b'; // Amber
    if (status === 'DELAYED') color = '#ef4444'; // Red
    if (isSelected) color = '#3b82f6'; // Selected Electric Blue

    const svgHtml = `
      <div style="
        width: 32px; 
        height: 32px; 
        display: flex; 
        align-items: center; 
        justify-content: center; 
        background: ${color}; 
        border: 3px solid #ffffff; 
        border-radius: 50%; 
        box-shadow: 0 4px 12px ${color}80;
        transform: ${isSelected ? 'scale(1.25)' : 'scale(1)'};
        transition: transform 0.2s;
      ">
        <div style="width: 10px; height: 10px; background: #ffffff; border-radius: 50%;"></div>
      </div>
    `;

    return L.divIcon({
      html: svgHtml,
      className: 'custom-leaflet-marker',
      iconSize: [32, 32],
      iconAnchor: [16, 16]
    });
  };

  return (
    <div style={{ height: height, width: '100%', position: 'relative' }}>
      <MapContainer 
        center={center} 
        zoom={8} 
        scrollWheelZoom={true}
        style={{ height: '100%', width: '100%', borderRadius: '12px' }}
      >
        {/* Dark Mode OpenStreetMap Raster Tile */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />

        {projects.map((project) => {
          if (!project.latitude || !project.longitude) return null;
          const isSelected = selectedProject && selectedProject.id === project.id;

          return (
            <Marker
              key={project.id}
              position={[project.latitude, project.longitude]}
              icon={createCustomIcon(project.status, isSelected)}
              eventHandlers={{
                click: () => onSelectProject && onSelectProject(project)
              }}
            >
              <Popup>
                <div style={{ minWidth: '220px', padding: '0.2rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                    <span style={{ fontSize: '0.65rem', fontWeight: 700, color: '#3b82f6' }}>{project.id}</span>
                    <span className={project.status === 'ON_TRACK' ? 'badge-green' : (project.status === 'AT_RISK' ? 'badge-yellow' : 'badge-red')}>
                      {project.status.replace('_', ' ')}
                    </span>
                  </div>

                  <h4 style={{ fontSize: '0.9rem', fontWeight: 700, margin: '0 0 0.25rem 0', color: '#f3f4f6' }}>
                    {project.name}
                  </h4>

                  <p style={{ fontSize: '0.75rem', color: '#9ca3af', margin: '0 0 0.5rem 0' }}>
                    📍 {project.district} District
                  </p>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', backgroundColor: '#111827', padding: '0.4rem', borderRadius: '6px', fontSize: '0.7rem', marginBottom: '0.5rem' }}>
                    <div>
                      <div style={{ color: '#9ca3af' }}>Physical</div>
                      <div style={{ fontWeight: 700, color: '#f3f4f6' }}>{project.current_progress}%</div>
                    </div>
                    <div>
                      <div style={{ color: '#9ca3af' }}>Expected</div>
                      <div style={{ fontWeight: 700, color: project.expected_progress > project.current_progress ? '#f87171' : '#34d399' }}>
                        {project.expected_progress}%
                      </div>
                    </div>
                    <div>
                      <div style={{ color: '#9ca3af' }}>Budget</div>
                      <div style={{ fontWeight: 700, color: '#f3f4f6' }}>₹{project.allocated_budget} Cr</div>
                    </div>
                    <div>
                      <div style={{ color: '#9ca3af' }}>Spent</div>
                      <div style={{ fontWeight: 700, color: '#60a5fa' }}>₹{project.spent_budget} Cr</div>
                    </div>
                  </div>

                  <button
                    onClick={() => onSelectProject && onSelectProject(project)}
                    className="btn-primary"
                    style={{ width: '100%', justifyContent: 'center', fontSize: '0.75rem', padding: '0.35rem' }}
                  >
                    Open Project Intelligence →
                  </button>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      {/* Map Legend Overlay */}
      <div style={{
        position: 'absolute',
        bottom: '16px',
        right: '16px',
        backgroundColor: 'rgba(17, 24, 39, 0.9)',
        backdropFilter: 'blur(8px)',
        border: '1px solid #374151',
        borderRadius: '8px',
        padding: '0.6rem 0.8rem',
        zIndex: 1000,
        fontSize: '0.75rem'
      }}>
        <div style={{ fontWeight: 700, color: '#9ca3af', marginBottom: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
          Health Status Legend
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#10b981' }}></span>
            <span>On Track</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#f59e0b' }}></span>
            <span>At Risk</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#ef4444' }}></span>
            <span>Delayed</span>
          </div>
        </div>
      </div>
    </div>
  );
}
