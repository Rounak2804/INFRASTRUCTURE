import React, { useState } from 'react';
import { Bot, Send, User, Sparkles, Building2 } from 'lucide-react';
import { queryAIAssistant } from '../utils/api';

export default function AIAssistant({ onNavigateToProject }) {
  const [queryInput, setQueryInput] = useState('');
  const [messages, setMessages] = useState([
    {
      sender: 'ai',
      text: 'Namaste! I am InfraSight AI Assistant for Government of Jharkhand. Ask me any natural language question about our statewide infrastructure project database.',
      data: null
    }
  ]);
  const [loading, setLoading] = useState(false);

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

    const userMsg = { sender: 'user', text: textToSend };
    setMessages(prev => [...prev, userMsg]);
    if (!qText) setQueryInput('');
    setLoading(true);

    try {
      const res = await queryAIAssistant(textToSend);
      const aiMsg = {
        sender: 'ai',
        text: res.answer_summary,
        data: res
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { sender: 'ai', text: 'Error executing query against database.' }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 100px)', gap: '1rem', maxWidth: '1000px', margin: '0 auto' }}>
      
      {/* Top Banner */}
      <div className="card-panel" style={{ padding: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <Bot color="#3b82f6" size={26} />
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#f3f4f6', margin: 0 }}>
              Natural Language Infrastructure AI Query Assistant
            </h2>
            <p style={{ fontSize: '0.78rem', color: '#9ca3af', margin: 0 }}>
              Query 127 Jharkhand infrastructure projects directly using plain English or Hindi prompts
            </p>
          </div>
        </div>

        {/* Sample Prompt Chips */}
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.75rem' }}>
          {sampleQueries.map((sq, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(sq)}
              style={{
                backgroundColor: '#111827',
                border: '1px solid #374151',
                color: '#60a5fa',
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
        {messages.map((m, idx) => (
          <div 
            key={idx}
            style={{
              display: 'flex',
              gap: '0.75rem',
              alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start',
              maxWidth: '85%'
            }}
          >
            {m.sender === 'ai' && (
              <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: '#1e3a8a', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Bot size={18} color="#ffffff" />
              </div>
            )}

            <div style={{
              backgroundColor: m.sender === 'user' ? '#1d4ed8' : '#111827',
              border: '1px solid #374151',
              borderRadius: '12px',
              padding: '0.85rem 1rem',
              color: '#f3f4f6',
              fontSize: '0.875rem'
            }}>
              <div>{m.text}</div>

              {/* Render Structured Table if AI returned query dataset */}
              {m.data && m.data.results && m.data.results.length > 0 && (
                <div style={{ marginTop: '0.85rem', overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.78rem', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ backgroundColor: '#1f293d', color: '#9ca3af' }}>
                        <th style={{ padding: '0.4rem 0.6rem' }}>Project Code & Name</th>
                        <th style={{ padding: '0.4rem 0.6rem' }}>District</th>
                        <th style={{ padding: '0.4rem 0.6rem' }}>Progress</th>
                        <th style={{ padding: '0.4rem 0.6rem' }}>Budget</th>
                        <th style={{ padding: '0.4rem 0.6rem' }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {m.data.results.map((r, rIdx) => (
                        <tr key={rIdx} style={{ borderBottom: '1px solid #374151' }}>
                          <td style={{ padding: '0.4rem 0.6rem', fontWeight: 700 }}>
                            <span style={{ color: '#60a5fa' }}>{r.id || r.company_name}</span> - {r.name || ''}
                          </td>
                          <td style={{ padding: '0.4rem 0.6rem' }}>{r.district || 'Jharkhand'}</td>
                          <td style={{ padding: '0.4rem 0.6rem', color: '#f87171', fontWeight: 700 }}>
                            {r.current_progress ? `${r.current_progress}%` : (r.rating ? `${r.rating}/100` : '-')}
                          </td>
                          <td style={{ padding: '0.4rem 0.6rem' }}>
                            {r.allocated_budget ? `₹${r.allocated_budget} Cr` : '-'}
                          </td>
                          <td style={{ padding: '0.4rem 0.6rem' }}>
                            {r.id && (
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
            </div>

            {m.sender === 'user' && (
              <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: '#374151', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <User size={18} color="#ffffff" />
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div style={{ color: '#9ca3af', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Bot size={18} className="animate-spin" color="#3b82f6" /> AI is querying the infrastructure database...
          </div>
        )}
      </div>

      {/* Input Box Bar */}
      <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="card-panel" style={{ padding: '0.65rem 1rem', display: 'flex', gap: '0.5rem' }}>
        <input
          type="text"
          placeholder="Ask a question (e.g., 'Which projects in Ranchi have budget spent > 80%?')..."
          value={queryInput}
          onChange={(e) => setQueryInput(e.target.value)}
          className="input-dark"
          style={{ flex: 1 }}
        />
        <button type="submit" className="btn-primary" disabled={loading}>
          <Send size={16} /> Query Database
        </button>
      </form>

    </div>
  );
}
