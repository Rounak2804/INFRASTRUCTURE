import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  MapPin, 
  IndianRupee, 
  Calendar, 
  AlertTriangle, 
  CheckCircle2, 
  TrendingUp, 
  Camera, 
  Bot, 
  Sliders,
  ShieldAlert,
  Activity,
  ArrowLeft
} from 'lucide-react';
import { fetchProjectDetails, analyzeCVImages } from '../utils/api';

export default function ProjectDetail({ project, onBack, onOpenSimulation }) {
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [cvAnalysis, setCvAnalysis] = useState(null);
  const [analyzingCV, setAnalyzingCV] = useState(false);

  useEffect(() => {
    if (project?.id) {
      loadProjectData(project.id);
    }
  }, [project]);

  async function loadProjectData(id) {
    setLoading(true);
    try {
      const data = await fetchProjectDetails(id);
      setDetails(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function triggerCVAnalysis() {
    if (!details) return;
    setAnalyzingCV(true);
    try {
      const res = await analyzeCVImages({
        project_id: details.project.id,
        reported_progress: details.project.current_progress,
        previous_progress: details.project.current_progress - 14.0
      });
      setCvAnalysis(res);
    } catch (e) {
      console.error(e);
    } finally {
      setAnalyzingCV(false);
    }
  }

  if (loading || !details) {
    return (
      <div style={{ padding: '3rem', textAlign: 'center', color: '#9ca3af' }}>
        <Activity size={32} className="animate-spin" color="#3b82f6" style={{ marginBottom: '1rem' }} />
        <p>Loading Deep Project Intelligence & AI Analytics...</p>
      </div>
    );
  }

  const p = details.project;
  const c = details.contractor;
  const analytics = details.analytics || {};
  const riskAnalysis = analytics.ai_risk_analysis || {};
  const delayPrediction = analytics.ai_delay_prediction || {};

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* Header Banner */}
      <div className="card-panel" style={{ padding: '1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
          <button className="btn-secondary" style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem' }} onClick={onBack}>
            <ArrowLeft size={14} /> Back to Projects
          </button>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span className={p.status === 'ON_TRACK' ? 'badge-green' : (p.status === 'AT_RISK' ? 'badge-yellow' : 'badge-red')}>
              {p.status.replace('_', ' ')}
            </span>
            <span className="badge-blue">
              Risk Score: {riskAnalysis.risk_score || p.risk_score}/100
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ fontSize: '0.75rem', color: '#3b82f6', fontWeight: 700 }}>{p.id} • {p.category}</div>
            <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#f3f4f6', margin: '0.2rem 0' }}>
              {p.name}
            </h1>
            <p style={{ fontSize: '0.85rem', color: '#9ca3af', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <MapPin size={16} color="#ef4444" /> {p.location_name || `${p.district}, Jharkhand`} • Department: {p.department}
            </p>
          </div>

          <button 
            className="btn-primary" 
            style={{ backgroundColor: '#8b5cf6', padding: '0.6rem 1.2rem', fontSize: '0.85rem' }}
            onClick={() => onOpenSimulation(p)}
          >
            <Sliders size={16} /> Open What-If Simulation Sandbox →
          </button>
        </div>

        {/* Tab Navigation */}
        <div style={{ display: 'flex', gap: '0.5rem', borderTop: '1px solid #374151', marginTop: '1.25rem', paddingTop: '0.75rem' }}>
          {[
            { id: 'overview', label: 'Overview & Contractor' },
            { id: 'financials', label: 'Financial vs Physical Audit' },
            { id: 'milestones', label: 'Milestones & Timeline' },
            { id: 'photos_ai', label: 'CV Photo AI Analysis' },
            { id: 'risk_prediction', label: 'AI Risk & Delay Prediction' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '0.45rem 0.9rem',
                borderRadius: '6px',
                fontSize: '0.8rem',
                fontWeight: 600,
                border: 'none',
                cursor: 'pointer',
                backgroundColor: activeTab === tab.id ? '#1f293d' : 'transparent',
                color: activeTab === tab.id ? '#3b82f6' : '#9ca3af',
                borderBottom: activeTab === tab.id ? '2px solid #3b82f6' : '2px solid transparent'
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Financial-Physical Discrepancy Warning Callout (If gap > 20%) */}
      {analytics.financial_physical_gap > 20 && (
        <div style={{
          backgroundColor: 'rgba(239, 68, 68, 0.12)',
          border: '1px solid rgba(239, 68, 68, 0.4)',
          borderRadius: '10px',
          padding: '1rem',
          display: 'flex',
          alignItems: 'center',
          gap: '1rem'
        }}>
          <ShieldAlert size={28} color="#f87171" />
          <div>
            <h4 style={{ color: '#f87171', margin: 0, fontSize: '0.95rem' }}>
              CRITICAL AUDIT DISCREPANCY DETECTED
            </h4>
            <p style={{ color: '#f3f4f6', fontSize: '0.85rem', margin: '0.2rem 0 0 0' }}>
              Financial disbursement is <strong style={{ color: '#60a5fa' }}>{analytics.financial_progress_pct}%</strong> (₹{p.spent_budget} Cr) while physical progress is only <strong style={{ color: '#f87171' }}>{p.current_progress}%</strong>. Discrepancy gap is <strong style={{ color: '#f87171' }}>+{analytics.financial_physical_gap}%</strong>. Immediate departmental audit recommended.
            </p>
          </div>
        </div>
      )}

      {/* TAB 1: OVERVIEW & CONTRACTOR */}
      {activeTab === 'overview' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '1.5rem' }}>
          
          <div className="card-panel">
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', color: '#f3f4f6' }}>
              Project Information & Timeline
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.25rem' }}>
              <div style={{ backgroundColor: '#111827', padding: '0.85rem', borderRadius: '8px' }}>
                <div style={{ fontSize: '0.75rem', color: '#9ca3af' }}>Allocated Budget</div>
                <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#f3f4f6' }}>₹{p.allocated_budget} Cr</div>
              </div>

              <div style={{ backgroundColor: '#111827', padding: '0.85rem', borderRadius: '8px' }}>
                <div style={{ fontSize: '0.75rem', color: '#9ca3af' }}>Amount Spent</div>
                <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#60a5fa' }}>₹{p.spent_budget} Cr</div>
              </div>

              <div style={{ backgroundColor: '#111827', padding: '0.85rem', borderRadius: '8px' }}>
                <div style={{ fontSize: '0.75rem', color: '#9ca3af' }}>Start Date</div>
                <div style={{ fontSize: '1rem', fontWeight: 700, color: '#f3f4f6' }}>{p.start_date}</div>
              </div>

              <div style={{ backgroundColor: '#111827', padding: '0.85rem', borderRadius: '8px' }}>
                <div style={{ fontSize: '0.75rem', color: '#9ca3af' }}>Expected Completion</div>
                <div style={{ fontSize: '1rem', fontWeight: 700, color: '#f87171' }}>{p.expected_completion_date}</div>
              </div>
            </div>

            <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#9ca3af', marginBottom: '0.5rem', textTransform: 'uppercase' }}>
              Physical vs Expected Progress
            </h4>
            <div style={{ marginBottom: '0.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.3rem' }}>
                <span>Physical Progress ({p.current_progress}%)</span>
                <span style={{ color: '#9ca3af' }}>Target Expected ({p.expected_progress}%)</span>
              </div>
              <div style={{ height: '10px', backgroundColor: '#111827', borderRadius: '6px', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${p.current_progress}%`, backgroundColor: p.status === 'ON_TRACK' ? '#10b981' : '#ef4444' }} />
              </div>
            </div>
          </div>

          {/* Contractor Intelligence Card */}
          <div className="card-panel">
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', color: '#f3f4f6' }}>
              Assigned Contractor Profile
            </h3>
            {c ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                <div style={{ backgroundColor: '#111827', padding: '1rem', borderRadius: '8px', border: '1px solid #374151' }}>
                  <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#f3f4f6' }}>{c.company_name}</div>
                  <div style={{ fontSize: '0.8rem', color: '#9ca3af', marginTop: '0.2rem' }}>
                    Contact Person: {c.contact_person} • Phone: {c.phone}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#9ca3af' }}>
                    Email: {c.email}
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <div style={{ backgroundColor: '#111827', padding: '0.75rem', borderRadius: '8px', textAlign: 'center' }}>
                    <div style={{ fontSize: '0.7rem', color: '#9ca3af' }}>Performance Rating</div>
                    <div style={{ fontSize: '1.3rem', fontWeight: 800, color: c.rating >= 75 ? '#34d399' : '#f87171' }}>
                      {c.rating}/100
                    </div>
                  </div>

                  <div style={{ backgroundColor: '#111827', padding: '0.75rem', borderRadius: '8px', textAlign: 'center' }}>
                    <div style={{ fontSize: '0.7rem', color: '#9ca3af' }}>Delayed Projects</div>
                    <div style={{ fontSize: '1.3rem', fontWeight: 800, color: c.delayed_projects_count > 3 ? '#f87171' : '#f3f4f6' }}>
                      {c.delayed_projects_count} / {c.total_projects}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <p style={{ color: '#9ca3af' }}>No contractor assigned record.</p>
            )}
          </div>

        </div>
      )}

      {/* TAB 2: FINANCIAL VS PHYSICAL AUDIT */}
      {activeTab === 'financials' && (
        <div className="card-panel">
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', color: '#f3f4f6' }}>
            Financial Disbursement vs Physical Ground Progress Audit
          </h3>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
            <div style={{ backgroundColor: '#111827', padding: '1rem', borderRadius: '8px' }}>
              <div style={{ fontSize: '0.8rem', color: '#9ca3af' }}>Financial Progress</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#60a5fa' }}>{analytics.financial_progress_pct}%</div>
              <div style={{ fontSize: '0.75rem', color: '#9ca3af' }}>₹{p.spent_budget} Cr disbursed of ₹{p.allocated_budget} Cr</div>
            </div>

            <div style={{ backgroundColor: '#111827', padding: '1rem', borderRadius: '8px' }}>
              <div style={{ fontSize: '0.8rem', color: '#9ca3af' }}>Physical Ground Progress</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 800, color: p.current_progress < analytics.financial_progress_pct ? '#f87171' : '#34d399' }}>
                {p.current_progress}%
              </div>
              <div style={{ fontSize: '0.75rem', color: '#9ca3af' }}>Verified site completion</div>
            </div>

            <div style={{ backgroundColor: '#111827', padding: '1rem', borderRadius: '8px' }}>
              <div style={{ fontSize: '0.8rem', color: '#9ca3af' }}>Audit Progress Gap</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 800, color: analytics.financial_physical_gap > 15 ? '#f87171' : '#34d399' }}>
                +{analytics.financial_physical_gap}%
              </div>
              <div style={{ fontSize: '0.75rem', color: '#9ca3af' }}>Financial minus Physical gap</div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: MILESTONES TIMELINE */}
      {activeTab === 'milestones' && (
        <div className="card-panel">
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', color: '#f3f4f6' }}>
            Project Execution Milestones Stepper
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {details.milestones.map((m, idx) => (
              <div 
                key={m.id}
                style={{
                  backgroundColor: '#111827',
                  border: '1px solid #374151',
                  borderRadius: '8px',
                  padding: '1rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                  <div style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    backgroundColor: m.completion_status === 'COMPLETED' ? '#10b981' : (m.completion_status === 'IN_PROGRESS' ? '#3b82f6' : '#374151'),
                    color: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: '0.85rem'
                  }}>
                    {idx + 1}
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, color: '#f3f4f6', fontSize: '0.95rem' }}>{m.title}</div>
                    <div style={{ fontSize: '0.75rem', color: '#9ca3af' }}>
                      Planned: {m.planned_start} to {m.planned_end} • Weightage: {m.weightage_percentage}%
                    </div>
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <span className={m.completion_status === 'COMPLETED' ? 'badge-green' : (m.completion_status === 'IN_PROGRESS' ? 'badge-blue' : 'badge-yellow')}>
                    {m.completion_status} ({m.current_progress}%)
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: COMPUTER VISION PHOTO AI ANALYSIS */}
      {activeTab === 'photos_ai' && (
        <div className="card-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#f3f4f6', margin: 0 }}>
                Computer Vision (CV) Construction Image Analysis
              </h3>
              <p style={{ fontSize: '0.8rem', color: '#9ca3af', margin: 0 }}>
                AI visual verification comparing site photos over time
              </p>
            </div>
            <button className="btn-primary" onClick={triggerCVAnalysis} disabled={analyzingCV}>
              <Bot size={16} /> {analyzingCV ? "Analyzing Site Photos..." : "Run AI CV Inspection"}
            </button>
          </div>

          {/* Photo Gallery Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
            {details.photos.length > 0 ? details.photos.map(ph => (
              <div key={ph.id} style={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: '8px', overflow: 'hidden' }}>
                <img src={ph.image_url} alt={ph.stage_label} style={{ width: '100%', height: '200px', objectFit: 'cover' }} />
                <div style={{ padding: '0.75rem' }}>
                  <div style={{ fontWeight: 700, color: '#f3f4f6', fontSize: '0.85rem' }}>{ph.stage_label}</div>
                  <div style={{ fontSize: '0.75rem', color: '#9ca3af' }}>Uploaded: {ph.uploaded_at}</div>
                </div>
              </div>
            )) : (
              <p style={{ color: '#9ca3af' }}>No site photos available.</p>
            )}
          </div>

          {/* CV Output Card */}
          {cvAnalysis && (
            <div style={{ backgroundColor: '#111827', border: '1px solid #3b82f6', borderRadius: '10px', padding: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#60a5fa', fontWeight: 700, fontSize: '0.95rem', marginBottom: '0.75rem' }}>
                <Bot size={20} /> AI Computer Vision Analysis Result
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
                <div style={{ backgroundColor: '#1f293d', padding: '0.75rem', borderRadius: '6px' }}>
                  <div style={{ fontSize: '0.7rem', color: '#9ca3af' }}>CV Structural Estimate</div>
                  <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#34d399' }}>{cvAnalysis.current_estimated_progress}%</div>
                </div>
                <div style={{ backgroundColor: '#1f293d', padding: '0.75rem', borderRadius: '6px' }}>
                  <div style={{ fontSize: '0.7rem', color: '#9ca3af' }}>Reported Field Progress</div>
                  <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#f3f4f6' }}>{cvAnalysis.reported_progress}%</div>
                </div>
                <div style={{ backgroundColor: '#1f293d', padding: '0.75rem', borderRadius: '6px' }}>
                  <div style={{ fontSize: '0.7rem', color: '#9ca3af' }}>Discrepancy Gap</div>
                  <div style={{ fontSize: '1.3rem', fontWeight: 800, color: cvAnalysis.anomaly_detected ? '#f87171' : '#34d399' }}>
                    {cvAnalysis.discrepancy}%
                  </div>
                </div>
              </div>

              <div style={{ color: cvAnalysis.anomaly_detected ? '#f87171' : '#34d399', fontWeight: 600, fontSize: '0.85rem' }}>
                {cvAnalysis.anomaly_message}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 5: AI RISK SCORE & DELAY PREDICTION */}
      {activeTab === 'risk_prediction' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
          
          {/* Risk Score Breakdown */}
          <div className="card-panel">
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', color: '#f3f4f6' }}>
              AI Risk Score Breakdown ({riskAnalysis.risk_score}/100)
            </h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.25rem' }}>
              {(riskAnalysis.factors || []).map((f, idx) => (
                <div key={idx} style={{ backgroundColor: '#111827', padding: '0.75rem', borderRadius: '8px', borderLeft: '3px solid #f87171' }}>
                  <div style={{ fontWeight: 700, color: '#f87171', fontSize: '0.85rem' }}>{f.factor} (Risk Weight: {f.score})</div>
                  <div style={{ fontSize: '0.78rem', color: '#9ca3af', marginTop: '0.2rem' }}>{f.description}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Delay Prediction */}
          <div className="card-panel">
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', color: '#f3f4f6' }}>
              ML Completion Delay Prediction
            </h3>

            <div style={{ backgroundColor: '#111827', padding: '1rem', borderRadius: '8px', marginBottom: '1rem' }}>
              <div style={{ fontSize: '0.75rem', color: '#9ca3af' }}>Predicted Completion Date</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#f87171' }}>
                {delayPrediction.predicted_completion_date}
              </div>
              <div style={{ fontSize: '0.8rem', color: '#f87171', fontWeight: 700, marginTop: '0.2rem' }}>
                ⚠ Estimated Delay: {delayPrediction.delay_days} days behind scheduled deadline ({p.expected_completion_date})
              </div>
            </div>

            <h4 style={{ fontSize: '0.85rem', fontWeight: 700, color: '#9ca3af', marginBottom: '0.5rem' }}>
              Contributing Delay Factors
            </h4>
            <ul style={{ paddingLeft: '1.2rem', color: '#9ca3af', fontSize: '0.8rem', lineHeight: '1.5' }}>
              {(delayPrediction.explanations || []).map((exp, i) => (
                <li key={i}>{exp}</li>
              ))}
            </ul>
          </div>

        </div>
      )}

    </div>
  );
}
