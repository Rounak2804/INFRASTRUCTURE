import React, { useState } from 'react';
import { Bot, Send, User, Sparkles, ThumbsDown, ThumbsUp, AlertCircle } from 'lucide-react';
import { queryAIAssistant } from '../utils/api';

export default function AIAssistant({ onNavigateToProject }) {
  const [queryInput, setQueryInput] = useState('');
  const [messages, setMessages] = useState([
    {
      sender: 'ai',
      text: 'Namaste! I am InfraSight AI Assistant for Government of Jharkhand. Ask me any natural language question about our statewide infrastructure project database.',
      data: null,
      id: 'welcome'
    }
  ]);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState({});

  const sampleQueries = [
    "Which projects in Ranchi are delayed by more than 20%?",
    "How many projects are at high risk?",
    "Which projects have spent more than 80% of their budget?",
    "Show contractors with delayed projects",
    "Which district has the most delayed infrastructure projects?"
  ];

  async function handleSend(qText) {
    const textToSend = qText || queryInput;
    if (!textToSend.trim()) return;

    const userMsg = { sender: 'user', text: textToSend, id: `user-${Date.now()}` };
    setMessages(prev => [...prev, userMsg]);
    if (!qText) setQueryInput('');
    setLoading(true);

    try {
      const res = await queryAIAssistant(textToSend);
      const aiMsg = {
        sender: 'ai',
        text: res.answer_summary,
        data: res,
        id: `ai-${Date.now()}`
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, {
        sender: 'ai',
        text: err.message || 'I could not complete that query. Check the API connection and try again.',
        error: true,
        id: `error-${Date.now()}`
      }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 100px)', gap: '1rem', maxWidth: '1000px', margin: '0 auto' }}>

      {/* Top Banner */}
      <div className="card-panel" style={{ padding: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <Bot color="#4f46e5" size={26} />
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#172033', margin: 0 }}>
              Infrastructure Decision Assistant
            </h2>
            <p style={{ fontSize: '0.78rem', color: '#64748b', margin: 0 }}>
              Evidence-based answers for Jharkhand projects, risk, budget, contractors, and district performance.
            </p>
          </div>
        </div>

        {/* Sample Prompt Chips */}
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.75rem' }} aria-label="Suggested questions">
          {sampleQueries.map((sq, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(sq)}
              style={{
                backgroundColor: '#f7f8fa',
                border: '1px solid #e2e8f0',
                color: '#4f46e5',
                padding: '0.35rem 0.65rem',
                borderRadius: '16px',
                fontSize: '0.72rem',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.3rem'
              }}
            >
              <Sparkles size={12} /> {sq}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Messages Container */}
      <div className="card-panel" style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem', padding: '1rem' }}>
        {messages.map((m) => (
          <div
            key={m.id}
            style={{
              display: 'flex',
              gap: '0.75rem',
              alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start',
              maxWidth: '85%'
            }}
          >
            {m.sender === 'ai' && (
              <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: '#3730a3', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Bot size={18} color="#ffffff" />
              </div>
            )}

            <div style={{
              backgroundColor: m.sender === 'user' ? '#4f46e5' : m.error ? '#fff7ed' : '#f7f8fa',
              border: '1px solid #e2e8f0',
              borderRadius: '12px',
              padding: '0.85rem 1rem',
              color: '#172033',
              fontSize: '0.875rem'
            }}>
              <div style={{ color: m.sender === 'user' ? '#ffffff' : '#172033', lineHeight: 1.5 }}>
                {m.error && <AlertCircle size={15} style={{ verticalAlign: 'middle', marginRight: '0.35rem', color: '#c2410c' }} />}
                {m.text}
              </div>

              {m.sender === 'ai' && !m.error && m.data?.warning && (
                <div style={{ marginTop: '0.65rem', color: '#92400e', fontSize: '0.76rem' }}>{m.data.warning}</div>
              )}

              {m.sender === 'ai' && !m.error && m.data?.suggestions?.length > 0 && (
                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginTop: '0.7rem' }}>
                  {m.data.suggestions.slice(0, 2).map((suggestion) => (
                    <button key={suggestion} type="button" className="btn-secondary" style={{ fontSize: '0.68rem', padding: '0.3rem 0.5rem' }} onClick={() => handleSend(suggestion)} disabled={loading}>
                      {suggestion}
                    </button>
                  ))}
                </div>
              )}

              {/* Render Structured Table if AI returned query dataset */}
              {m.data && m.data.results && m.data.results.length > 0 && (
                <div style={{ marginTop: '0.85rem', overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.78rem', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ backgroundColor: '#ffffff', color: '#64748b' }}>
                        <th style={{ padding: '0.4rem 0.6rem' }}>{m.data.data_type === 'contractor_list' ? 'Contractor' : m.data.data_type === 'district_summary' ? 'District' : 'Project'}</th>
                        <th style={{ padding: '0.4rem 0.6rem' }}>{m.data.data_type === 'contractor_list' ? 'Rating' : m.data.data_type === 'district_summary' ? 'Projects' : 'District'}</th>
                        <th style={{ padding: '0.4rem 0.6rem' }}>{m.data.data_type === 'contractor_list' ? 'Delayed Projects' : m.data.data_type === 'district_summary' ? 'Delayed' : 'Progress'}</th>
                        <th style={{ padding: '0.4rem 0.6rem' }}>{m.data.data_type === 'contractor_list' || m.data.data_type === 'district_summary' ? 'Risk' : 'Budget'}</th>
                        <th style={{ padding: '0.4rem 0.6rem' }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {m.data.results.map((r, rIdx) => (
                        <tr key={rIdx} style={{ borderBottom: '1px solid #e2e8f0' }}>
                          <td style={{ padding: '0.4rem 0.6rem', fontWeight: 700 }}>
                            <span style={{ color: '#4f46e5' }}>{r.id || r.company_name || r.district}</span>{r.name ? ` - ${r.name}` : ''}
                          </td>
                          <td style={{ padding: '0.4rem 0.6rem' }}>{r.district || r.total || (r.rating ? `${r.rating}/100` : 'Jharkhand')}</td>
                          <td style={{ padding: '0.4rem 0.6rem', color: '#dc3f4f', fontWeight: 700 }}>
                            {r.current_progress != null ? `${r.current_progress}%` : r.delayed_projects_count != null ? r.delayed_projects_count : r.delayed_count != null ? r.delayed_count : '-'}
                          </td>
                          <td style={{ padding: '0.4rem 0.6rem' }}>
                            {r.allocated_budget ? `₹${r.allocated_budget} Cr` : r.avg_risk != null ? r.avg_risk : '-'}
                          </td>
                          <td style={{ padding: '0.4rem 0.6rem' }}>
                            {r.id && m.data.data_type === 'project_list' && (
                              <button
                                className="btn-secondary"
                                style={{ fontSize: '0.65rem', padding: '0.2rem 0.4rem' }}
                                onClick={() => onNavigateToProject({ id: r.id })}
                              >
                                View →
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {m.sender === 'ai' && !m.error && m.data && m.data.results?.length === 0 && (
                <div style={{ marginTop: '0.75rem', color: '#64748b', fontSize: '0.76rem' }}>
                  No matching records were found. Try widening the district or threshold.
                </div>
              )}

              {m.sender === 'ai' && !m.error && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.7rem', color: '#64748b', fontSize: '0.68rem' }}>
                  <span>Was this useful?</span>
                  <button type="button" title="Helpful" aria-label="Mark response helpful" onClick={() => setFeedback(prev => ({ ...prev, [m.id]: 'up' }))} style={{ border: 0, background: 'transparent', color: feedback[m.id] === 'up' ? '#047857' : '#64748b', cursor: 'pointer' }}><ThumbsUp size={14} /></button>
                  <button type="button" title="Not helpful" aria-label="Mark response not helpful" onClick={() => setFeedback(prev => ({ ...prev, [m.id]: 'down' }))} style={{ border: 0, background: 'transparent', color: feedback[m.id] === 'down' ? '#b91c1c' : '#64748b', cursor: 'pointer' }}><ThumbsDown size={14} /></button>
                </div>
              )}
            </div>

            {m.sender === 'user' && (
              <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <User size={18} color="#ffffff" />
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div style={{ color: '#64748b', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Bot size={18} className="animate-spin" color="#4f46e5" /> Checking project records...
          </div>
        )}
      </div>

      {/* Input Box Bar */}
      <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="card-panel" style={{ padding: '0.65rem 1rem', display: 'flex', gap: '0.5rem' }}>
        <input
          type="text"
          placeholder="Ask about delays, risk, budget, contractors, or districts..."
          maxLength={500}
          value={queryInput}
          onChange={(e) => setQueryInput(e.target.value)}
          className="input-dark"
          style={{ flex: 1 }}
        />
        <button type="submit" className="btn-primary" disabled={loading}>
          <Send size={16} /> Ask assistant
        </button>
      </form>

    </div>
  );
}
