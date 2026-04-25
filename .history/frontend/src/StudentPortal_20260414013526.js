import React, { useState, useEffect } from 'react';

const API = 'http://localhost:5000';
const H = t => ({ Authorization: `Bearer ${t}` });

export default function StudentPortal({ token, username }) {
  const [stats, setStats] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', issue: '', message: '' });
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch(`${API}/api/dashboard`, { headers: H(token) })
      .then(r => r.json()).then(setStats);
  }, [token]);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const submitFeedback = async () => {
    if (!form.name || !form.message) return;
    setLoading(true);
    await fetch(`${API}/api/feedback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    });
    setSent(true);
    setLoading(false);
  };

  const inp = {
    width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)',
    border: '1px solid var(--border)', background: 'var(--bg3)',
    color: 'var(--text)', fontSize: 13, outline: 'none', marginBottom: 12
  };

  return (
    <div style={{ padding: 32, maxWidth: 1000 }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 26, fontWeight: 700, marginBottom: 4 }}>Student Portal</h1>
        <p style={{ fontSize: 14, color: 'var(--text2)' }}>Welcome, {username}! Your academic overview and support center.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginBottom: 24 }}>
        {[
          { label: 'Platform Students', value: stats?.total_students?.toLocaleString(), color: 'var(--accent2)', bg: 'rgba(56,139,253,0.08)', border: 'rgba(56,139,253,0.2)' },
          { label: 'Platform Avg CGPA', value: stats?.avg_cgpa, color: 'var(--green)', bg: 'rgba(63,185,80,0.08)', border: 'rgba(63,185,80,0.2)' },
          { label: 'Avg Attendance', value: `${stats?.avg_attendance}%`, color: 'var(--yellow)', bg: 'rgba(210,153,34,0.08)', border: 'rgba(210,153,34,0.2)' },
        ].map((s, i) => (
          <div key={i} style={{ padding: '18px 20px', borderRadius: 'var(--radius)', background: s.bg, border: `1px solid ${s.border}` }}>
            <div style={{ fontSize: 11, color: 'var(--text2)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 1, fontWeight: 700 }}>{s.label}</div>
            <div style={{ fontSize: 28, fontWeight: 700, color: s.color, fontFamily: 'var(--mono)' }}>{s.value || '...'}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
        <div style={{ background: 'var(--card)', borderRadius: 'var(--radius)', border: '1px solid var(--border)', padding: 24 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text2)', marginBottom: 16, textTransform: 'uppercase', letterSpacing: 1 }}>Academic Tips to Stay LOW Risk</div>
          {[
            ['Attendance', 'Maintain above 75% attendance every semester'],
            ['CGPA', 'Keep CGPA above 2.8 to avoid MEDIUM risk zone'],
            ['Backlogs', 'Clear all backlogs — top dropout predictor'],
            ['LMS Activity', 'Login to LMS regularly to show engagement'],
            ['Assignments', 'Score above 70 on all assignments'],
          ].map(([title, tip]) => (
            <div key={title} style={{ marginBottom: 10, padding: '10px 14px', background: 'var(--bg3)', borderRadius: 'var(--radius-sm)', display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent)', marginTop: 5, flexShrink: 0 }} />
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--accent2)', marginBottom: 2 }}>{title}</div>
                <div style={{ fontSize: 12, color: 'var(--text2)', lineHeight: 1.5 }}>{tip}</div>
              </div>
            </div>
          ))}
        </div>

        <div style={{ background: 'var(--card)', borderRadius: 'var(--radius)', border: '1px solid var(--border)', padding: 24 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text2)', marginBottom: 16, textTransform: 'uppercase', letterSpacing: 1 }}>
            {sent ? 'Feedback Submitted!' : 'Submit Feedback / Support Request'}
          </div>
          {sent ? (
            <div style={{ textAlign: 'center', padding: '32px 0' }}>
              <div style={{ fontSize: 48, marginBottom: 12, color: 'var(--green)' }}>✓</div>
              <p style={{ color: 'var(--green)', fontWeight: 700, fontSize: 16, marginBottom: 8 }}>Thank you!</p>
              <p style={{ color: 'var(--text2)', fontSize: 13, marginBottom: 20 }}>Your feedback has been submitted successfully.</p>
              <button onClick={() => { setSent(false); setForm({ name:'',email:'',issue:'',message:'' }); }} style={{ padding: '8px 20px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', background: 'transparent', color: 'var(--text2)', cursor: 'pointer', fontSize: 13 }}>Submit Another</button>
            </div>
          ) : (
            <>
              <input style={inp} placeholder="Your Name *" value={form.name} onChange={e => set('name', e.target.value)} onFocus={e => e.target.style.borderColor='var(--accent)'} onBlur={e => e.target.style.borderColor='var(--border)'} />
              <input style={inp} placeholder="Your Email" value={form.email} onChange={e => set('email', e.target.value)} onFocus={e => e.target.style.borderColor='var(--accent)'} onBlur={e => e.target.style.borderColor='var(--border)'} />
              <select style={{ ...inp, appearance: 'none' }} value={form.issue} onChange={e => set('issue', e.target.value)}>
                <option value="">Select Issue Type</option>
                <option>Academic Support</option>
                <option>Technical Issue</option>
                <option>General Feedback</option>
                <option>Attendance Query</option>
                <option>Other</option>
              </select>
              <textarea style={{ ...inp, height: 80, resize: 'none' }} placeholder="Your message *" value={form.message} onChange={e => set('message', e.target.value)} onFocus={e => e.target.style.borderColor='var(--accent)'} onBlur={e => e.target.style.borderColor='var(--border)'} />
              <button onClick={submitFeedback} disabled={loading || !form.name || !form.message} style={{ width: '100%', padding: 12, borderRadius: 'var(--radius-sm)', border: 'none', background: (!form.name || !form.message) ? 'var(--bg3)' : 'var(--accent)', color: '#fff', fontSize: 14, fontWeight: 700, cursor: (!form.name || !form.message) ? 'not-allowed' : 'pointer', transition: 'all 0.2s' }}>
                {loading ? 'Submitting...' : 'Submit Feedback'}
              </button>
            </>
          )}
        </div>
      </div>

      <div style={{ background: 'var(--card)', borderRadius: 'var(--radius)', border: '1px solid var(--border)', padding: 24 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text2)', marginBottom: 16, textTransform: 'uppercase', letterSpacing: 1 }}>Risk Zone Guide — Where Do You Stand?</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14 }}>
          {[
            { label: 'HIGH Risk Zone', desc: 'Attendance < 60% OR CGPA < 2.0 OR Backlogs > 3', color: 'var(--red)', bg: 'rgba(248,81,73,0.08)', border: 'rgba(248,81,73,0.2)', action: 'Immediate counseling required' },
            { label: 'MEDIUM Risk Zone', desc: 'Attendance < 75% OR CGPA < 2.8 OR Backlogs > 1', color: 'var(--yellow)', bg: 'rgba(210,153,34,0.08)', border: 'rgba(210,153,34,0.2)', action: 'Monitor and improve performance' },
            { label: 'LOW Risk Zone', desc: 'Attendance ≥ 75% AND CGPA ≥ 2.8 AND Backlogs = 0', color: 'var(--green)', bg: 'rgba(63,185,80,0.08)', border: 'rgba(63,185,80,0.2)', action: 'Keep up the good work!' },
          ].map(r => (
            <div key={r.label} style={{ padding: '16px 18px', borderRadius: 'var(--radius-sm)', background: r.bg, border: `1px solid ${r.border}` }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: r.color, marginBottom: 8 }}>{r.label}</div>
              <div style={{ fontSize: 12, color: 'var(--text2)', lineHeight: 1.6, marginBottom: 8 }}>{r.desc}</div>
              <div style={{ fontSize: 11, fontWeight: 600, color: r.color }}>{r.action}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}