import React, { useState, useEffect } from 'react';
import { Camera, MapPin, UploadCloud, Wifi, WifiOff, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';
import { fetchProjects, submitFieldUpdate } from '../utils/api';
import { saveToOfflineQueue, getOfflineQueue, clearOfflineQueue, removeOfflineItem } from '../utils/offlineQueue';

export default function FieldUpdate({ isOfflineMode, setIsOfflineMode, onUpdateSubmitted }) {
  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState('PRJ-JH-2026-001');
  const [inspectorName, setInspectorName] = useState('Er. Rajesh Mahato');
  const [previousProgress, setPreviousProgress] = useState(30.0);
  const [reportedProgress, setReportedProgress] = useState(43.0);
  const [remarks, setRemarks] = useState('Pillar reinforcement shuttering in progress. Extra labor requested.');
  const [lat, setLat] = useState(23.3445);
  const [lng, setLng] = useState(85.3099);
  const [photoUrl, setPhotoUrl] = useState('https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=600');
  
  const [offlineQueue, setOfflineQueue] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null);

  useEffect(() => {
    fetchProjects().then(data => {
      setProjects(data.projects || []);
    });
    refreshQueue();
  }, []);

  useEffect(() => {
    const proj = projects.find(p => p.id === selectedProjectId);
    if (proj) {
      setPreviousProgress(proj.current_progress);
      setReportedProgress(Math.min(100, proj.current_progress + 8.0));
    }
  }, [selectedProjectId, projects]);

  function refreshQueue() {
    setOfflineQueue(getOfflineQueue());
  }

  function captureGPSLocation() {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLat(roundCoord(pos.coords.latitude));
          setLng(roundCoord(pos.coords.longitude));
          setStatusMsg({ type: 'success', text: `Captured GPS: ${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}` });
        },
        () => {
          setLat(23.3445);
          setLng(85.3099);
          setStatusMsg({ type: 'info', text: 'Used Site Geotag Reference: 23.3445 N, 85.3099 E' });
        }
      );
    }
  }

  function roundCoord(c) {
    return Math.round(c * 10000) / 10000;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setStatusMsg(null);

    const payload = {
      project_id: selectedProjectId,
      submitted_by_name: inspectorName,
      previous_progress: Number(previousProgress),
      reported_progress: Number(reportedProgress),
      remarks: remarks,
      latitude: Number(lat),
      longitude: Number(lng),
      photo_url: photoUrl,
      synced_from_offline: isOfflineMode
    };

    if (isOfflineMode) {
      saveToOfflineQueue(payload);
      refreshQueue();
      setSubmitting(false);
      setStatusMsg({
        type: 'offline',
        text: '💾 Network Offline: Field update saved locally to Offline Queue (Pending Sync).'
      });
      if (onUpdateSubmitted) onUpdateSubmitted();
    } else {
      try {
        const res = await submitFieldUpdate(payload);
        setSubmitting(false);
        setStatusMsg({
          type: 'success',
          text: `✔ Update Synced to Central Command Server! (New Progress: ${res.new_project_progress}%, AI Verified: ${res.ai_verified_progress}%)`
        });
        if (onUpdateSubmitted) onUpdateSubmitted();
      } catch (err) {
        setSubmitting(false);
        setStatusMsg({ type: 'error', text: 'Failed to connect to server. Saved to offline queue instead.' });
        saveToOfflineQueue(payload);
        refreshQueue();
      }
    }
  }

  async function syncOfflineQueueNow() {
    const queue = getOfflineQueue();
    if (queue.length === 0) return;
    setSubmitting(true);
    setStatusMsg({ type: 'info', text: 'Syncing offline field queue items to central database...' });

    let count = 0;
    for (const item of queue) {
      try {
        await submitFieldUpdate(item.data);
        removeOfflineItem(item.id);
        count++;
      } catch (e) {
        console.error(e);
      }
    }

    refreshQueue();
    setSubmitting(false);
    setStatusMsg({
      type: 'success',
      text: `🎉 Successfully synchronized ${count} offline updates to live central database!`
    });
    if (onUpdateSubmitted) onUpdateSubmitted();
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', maxWidth: '800px', margin: '0 auto' }}>
      
      {/* Network Status Header Bar */}
      <div className="card-panel" style={{
        backgroundColor: isOfflineMode ? 'rgba(239,68,68,0.1)' : 'rgba(16,185,129,0.1)',
        border: isOfflineMode ? '1px solid rgba(239,68,68,0.3)' : '1px solid rgba(16,185,129,0.3)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            {isOfflineMode ? <WifiOff size={22} color="#f87171" /> : <Wifi size={22} color="#34d399" />}
            <div>
              <h3 style={{ fontSize: '1rem', fontWeight: 800, margin: 0, color: isOfflineMode ? '#f87171' : '#34d399' }}>
                {isOfflineMode ? 'OFFLINE WORKFLOW ACTIVE (No Connectivity)' : 'ONLINE SERVER CONNECTED'}
              </h3>
              <p style={{ fontSize: '0.75rem', color: '#9ca3af', margin: 0 }}>
                {isOfflineMode ? 'Submissions store locally in browser cache and auto-sync when network restores.' : 'Direct instant submission to central server and live GIS map.'}
              </p>
            </div>
          </div>

          <button 
            className="btn-secondary" 
            style={{ fontSize: '0.75rem', padding: '0.35rem 0.65rem' }}
            onClick={() => setIsOfflineMode(!isOfflineMode)}
          >
            Switch to {isOfflineMode ? 'Online Mode' : 'Offline Mode'}
          </button>
        </div>
      </div>

      {/* Field Form Card */}
      <form onSubmit={handleSubmit} className="card-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#f3f4f6', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Camera color="#3b82f6" size={20} /> Site Inspector Progress Submission
        </h2>

        {/* Project Dropdown */}
        <div>
          <label style={{ fontSize: '0.8rem', color: '#9ca3af', display: 'block', marginBottom: '0.3rem' }}>Target Infrastructure Project:</label>
          <select
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            className="input-dark"
            style={{ fontWeight: 600 }}
          >
            {projects.map(p => (
              <option key={p.id} value={p.id}>{p.id} - {p.name} ({p.district})</option>
            ))}
          </select>
        </div>

        {/* Inspector Name */}
        <div>
          <label style={{ fontSize: '0.8rem', color: '#9ca3af', display: 'block', marginBottom: '0.3rem' }}>Site Inspector Engineer Name:</label>
          <input
            type="text"
            value={inspectorName}
            onChange={(e) => setInspectorName(e.target.value)}
            className="input-dark"
          />
        </div>

        {/* Progress Inputs */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div>
            <label style={{ fontSize: '0.8rem', color: '#9ca3af', display: 'block', marginBottom: '0.3rem' }}>Previous Milestone Progress (%):</label>
            <input
              type="number"
              value={previousProgress}
              onChange={(e) => setPreviousProgress(e.target.value)}
              className="input-dark"
            />
          </div>
          <div>
            <label style={{ fontSize: '0.8rem', color: '#9ca3af', display: 'block', marginBottom: '0.3rem' }}>New Reported Physical Progress (%):</label>
            <input
              type="number"
              value={reportedProgress}
              onChange={(e) => setReportedProgress(e.target.value)}
              className="input-dark"
              style={{ color: '#34d399', fontWeight: 700 }}
            />
          </div>
        </div>

        {/* Remarks */}
        <div>
          <label style={{ fontSize: '0.8rem', color: '#9ca3af', display: 'block', marginBottom: '0.3rem' }}>Field Remarks & Technical Observations:</label>
          <textarea
            rows={3}
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            className="input-dark"
          />
        </div>

        {/* GPS Geotagging */}
        <div style={{ backgroundColor: '#111827', padding: '0.85rem', borderRadius: '8px', border: '1px solid #374151' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#f3f4f6', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <MapPin size={16} color="#ef4444" /> GPS Geotag Coordinate Verification
            </span>
            <button type="button" className="btn-secondary" style={{ fontSize: '0.7rem', padding: '0.25rem 0.5rem' }} onClick={captureGPSLocation}>
              Capture Geotag
            </button>
          </div>
          <div style={{ fontSize: '0.75rem', color: '#9ca3af' }}>
            Latitude: <strong style={{ color: '#f3f4f6' }}>{lat} N</strong> • Longitude: <strong style={{ color: '#f3f4f6' }}>{lng} E</strong>
          </div>
        </div>

        {/* Photo URL */}
        <div>
          <label style={{ fontSize: '0.8rem', color: '#9ca3af', display: 'block', marginBottom: '0.3rem' }}>Construction Site Photo URL:</label>
          <input
            type="text"
            value={photoUrl}
            onChange={(e) => setPhotoUrl(e.target.value)}
            className="input-dark"
          />
        </div>

        {/* Status Message Alert */}
        {statusMsg && (
          <div style={{
            padding: '0.75rem',
            borderRadius: '8px',
            fontSize: '0.8rem',
            fontWeight: 600,
            backgroundColor: statusMsg.type === 'success' ? 'rgba(16,185,129,0.15)' : (statusMsg.type === 'offline' ? 'rgba(245,158,11,0.15)' : 'rgba(239,68,68,0.15)'),
            color: statusMsg.type === 'success' ? '#34d399' : (statusMsg.type === 'offline' ? '#fbbf24' : '#f87171')
          }}>
            {statusMsg.text}
          </div>
        )}

        <button type="submit" className="btn-primary" style={{ justifyContent: 'center', padding: '0.65rem', fontSize: '0.9rem' }} disabled={submitting}>
          <UploadCloud size={18} /> {isOfflineMode ? 'Save to Offline Queue' : 'Submit Live Field Update'}
        </button>
      </form>

      {/* Offline Pending Sync Queue Drawer Panel */}
      <div className="card-panel">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
          <div>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: 0, color: '#f3f4f6' }}>
              Local Offline Pending Queue ({offlineQueue.length} items)
            </h3>
            <p style={{ fontSize: '0.75rem', color: '#9ca3af', margin: 0 }}>
              Updates cached offline waiting for network sync
            </p>
          </div>

          {offlineQueue.length > 0 && (
            <button className="btn-primary" style={{ backgroundColor: '#10b981', fontSize: '0.75rem', padding: '0.35rem 0.75rem' }} onClick={syncOfflineQueueNow} disabled={submitting}>
              <RefreshCw size={14} className={submitting ? "animate-spin" : ""} /> Sync Queue to Server Now
            </button>
          )}
        </div>

        {offlineQueue.length === 0 ? (
          <p style={{ fontSize: '0.8rem', color: '#9ca3af', margin: 0 }}>All local updates are fully synchronized with central server.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {offlineQueue.map(item => (
              <div key={item.id} style={{ backgroundColor: '#111827', padding: '0.65rem', borderRadius: '6px', display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
                <div>
                  <span style={{ color: '#3b82f6', fontWeight: 700 }}>{item.data.project_id}</span> • Progress: <strong style={{ color: '#34d399' }}>{item.data.reported_progress}%</strong>
                  <div style={{ color: '#9ca3af', fontSize: '0.7rem' }}>Saved: {item.savedAt}</div>
                </div>
                <span className="badge-yellow">Pending Sync</span>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
