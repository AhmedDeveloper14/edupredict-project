import React, { useState, useEffect } from 'react';

const API = 'http://localhost:5000';
const H = t => ({ Authorization: `Bearer ${t}` });

export default function StudentPortal({ token, username }) {
  const [stats,   setStats]   = useState(null);
  const [myData,  setMyData]  = useState(null);
  const [form,    setForm]    = useState({ name: '', email: '', issue: '', message: '' });
  const [sent,    setSent]    = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch(`${API}/api/dashboard`, { headers: H(token) }).then(r => r.json()).then(setStats).catch(() => {});
    if (username && username.startsWith('STU')) {
      fetch(`${API}/api/my-profile`, { headers: H(token) }).then(r => r.json()).then(d => { if (!d.error) setMyData(d); }).catch(() => {});
    }
  }, [token, username]);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const submitFeedback = async () => {
    if (!form.name || !form.message) return;
    setLoading(true);
    await fetch(`${API}/api/feedback`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    setSent(true); setLoading(false);
  };

  const riskColor  = r => r === 'HIGH' ? '#dc2626' : r === 'MEDIUM' ? '#d97706' : '#059669';
  const riskBg     = r => r === 'HIGH' ? 'rgba(220,38,38,0.08)'  : r === 'MEDIUM' ? 'rgba(217,119,6,0.08)'  : 'rgba(5,150,105,0.08)';
  const riskBorder = r => r === 'HIGH' ? 'rgba(220,38,38,0.2)'   : r === 'MEDIUM' ? 'rgba(217,119,6,0.2)'   : 'rgba(5,150,105,0.2)';

  const inp = { width: '100%', padding: '11px 14px', borderRadius: 'var(--radius-sm)', border: '1.5px solid var(--border)', background: 'var(--bg3)', color: 'var(--text)', fontSize: 13, outline: 'none', marginBottom: 12, fontFamily: 'var(--font)', transition: 'all 0.2s' };

  return (
    <div style={{ padding: 32, maxWidth: 1000 }}>
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
          <div style={{ width: 4, height: 28, background: 'linear-gradient(180deg, var(--accent), var(--accent2))', borderRadius: 2 }} />
          <h1 style={{ fontSize: 26, fontWeight: 800, color: 'var(--text)', letterSpacing: -0.5 }}>Student Portal</h1>
        </div>
        <p style={{ fontSize: 14, color: 'var(--text2)', marginLeft: 16 }}>Welcome, <strong>{username}</strong>! Here is your personal academic overview.</p>
      </div>

      {myData && (
        <div style={{ background: 'var(--card)', borderRadius: 'var(--radius)', border: '1px solid var(--border)', padding: 24, marginBottom: 24, boxShadow: 'var(--shadow)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: 1 }}>My Academic Profile — {username}</div>
            <div style={{ padding: '4px 14px', borderRadius: 20, background: riskBg(myData.predicted_risk), border: `1px solid ${riskBorder(myData.predicted_risk)}`, color: riskColor(myData.predicted_risk), fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5 }}>{myData.predicted_risk} RISK</div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 18 }}>
            {[
              ['My CGPA',       myData.cgpa,                     myData.cgpa < 2 ? '#dc2626' : myData.cgpa < 2.8 ? '#d97706' : '#059669'],
              ['My Attendance', `${myData.attendance_percentage}%`, myData.attendance_percentage < 60 ? '#dc2626' : myData.attendance_percentage < 75 ? '#d97706' : '#059669'],
              ['My Backlogs',   myData.previous_backlogs,           myData.previous_backlogs > 3 ? '#dc2626' : myData.previous_backlogs > 1 ? '#d97706' : '#059669'],
              ['LMS Logins',    myData.lms_logins,                  myData.lms_logins < 20 ? '#dc2626' : myData.lms_logins < 50 ? '#d97706' : '#059669'],
            ].map(([label, val, color]) => (
              <div key={label} style={{ padding: '16px 18px', borderRadius: 'var(--radius-sm)', background: 'var(--bg3)', border: '1px solid var(--border)', textAlign: 'center' }}>
                <div style={{ fontSize: 10, color: 'var(--text2)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 1, fontWeight: 700 }}>{label}</div>
                <div style={{ fontSize: 24, fontWeight: 800, color, fontFamily: 'var(--mono)' }}>{val}</div>
              </div>
            ))}
          </div>

          {myData.risk_probability_high !== undefined && (
            <div style={{ padding: '16px 18px', borderRadius: 'var(--radius-sm)', background: riskBg(myData.predicted_risk), border: `1px solid ${riskBorder(myData.predicted_risk)}` }}>
              <div style={{ display: 'flex', gap: 24, marginBottom: 12 }}>
                {[['High', myData.risk_probability_high, '#dc2626'], ['Medium', myData.risk_probability_medium, '#d97706'], ['Low', myData.risk_probability_low, '#059669']].map(([label, val, color]) => (
                  <div key={label} style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                      <span style={{ fontSize: 12, color: 'var(--text2)' }}>{label} Risk</span>
                      <span style={{ fontSize: 12, fontWeight: 700, color, fontFamily: 'var(--mono)' }}>{val}%</span>
                    </div>
                    <div style={{ height: 6, background: 'var(--border)', borderRadius: 3, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${val}%`, background: color, borderRadius: 3 }} />
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ fontSize: 13, color: riskColor(myData.predicted_risk), fontWeight: 600 }}>
                {myData.predicted_risk === 'HIGH'   && '⚠ Immediate attention required. Please contact your teacher or academic counselor.'}
                {myData.predicted_risk === 'MEDIUM' && '◑ Monitor your performance. Focus on attendance and clearing pending backlogs.'}
                {myData.predicted_risk === 'LOW'    && '✓ Great job! Keep maintaining your current performance level.'}
              </div>
            </div>
          )}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginBottom: 24 }}>
        {[
          { label: 'Platform Students',    value: stats?.total_students?.toLocaleString(), color: 'var(--accent)', bg: 'rgba(79,70,229,0.06)',  border: 'rgba(79,70,229,0.15)'  },
          { label: 'Platform Avg CGPA',    value: stats?.avg_cgpa,                         color: '#059669',       bg: 'rgba(5,150,105,0.06)',  border: 'rgba(5,150,105,0.15)'  },
          { label: 'Platform Avg Attend.', value: `${stats?.avg_attendance}%`,             color: '#d97706',       bg: 'rgba(217,119,6,0.06)',  border: 'rgba(217,119,6,0.15)'  },
        ].map((s, i) => (
          <div key={i} style={{ padding: '20px 22px', borderRadius: 'var(--radius)', background: s.bg, border: `1px solid ${s.border}`, boxShadow: 'var(--shadow)' }}>
            <div style={{ fontSize: 11, color: 'var(--text2)', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 1, fontWeight: 700 }}>{s.label}</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: s.color, fontFamily: 'var(--mono)' }}>{s.value || '...'}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
        <div style={{ background: 'var(--card)', borderRadius: 'var(--radius)', border: '1px solid var(--border)', padding: 24, boxShadow: 'var(--shadow)' }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text2)', marginBottom: 16, textTransform: 'uppercase', letterSpacing: 1 }}>Academic Tips to Stay LOW Risk</div>
          {[
            ['Attendance', '#059669', 'Maintain above 75% attendance every semester'],
            ['CGPA',       'var(--accent)', 'Keep CGPA above 2.8 to avoid MEDIUM risk zone'],
            ['Backlogs',   '#dc2626', 'Clear all backlogs — top dropout predictor'],
            ['LMS',        '#d97706', 'Login to LMS regularly to show engagement'],
            ['Assignments','#059669', 'Score above 70 on all assignments consistently'],
          ].map(([title, color, tip]) => (
            <div key={title} style={{ marginBottom: 10, padding: '11px 14px', background: 'var(--bg3)', borderRadius: 'var(--radius-sm)', display: 'flex', gap: 12, alignItems: 'flex-start', borderLeft: `3px solid ${color}` }}>
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color, marginBottom: 2 }}>{title}</div>
                <div style={{ fontSize: 12, color: 'var(--text2)', lineHeight: 1.5 }}>{tip}</div>
              </div>
            </div>
          ))}
        </div>

        <div style={{ background: 'var(--card)', borderRadius: 'var(--radius)', border: '1px solid var(--border)', padding: 24, boxShadow: 'var(--shadow)' }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text2)', marginBottom: 16, textTransform: 'uppercase', letterSpacing: 1 }}>
            {sent ? 'Feedback Submitted!' : 'Submit Feedback / Support Request'}
          </div>
          {sent ? (
            <div style={{ textAlign: 'center', padding: '32px 0' }}>
              <div style={{ fontSize: 48, marginBottom: 12, color: '#059669' }}>✓</div>
              <p style={{ color: '#059669', fontWeight: 700, fontSize: 16, marginBottom: 8 }}>Thank you!</p>
              <p style={{ color: 'var(--text2)', fontSize: 13, marginBottom: 20 }}>Your feedback has been submitted successfully.</p>
              <button onClick={() => { setSent(false); setForm({ name:'',email:'',issue:'',message:'' }); }} style={{ padding: '8px 20px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', background: 'transparent', color: 'var(--text2)', cursor: 'pointer', fontSize: 13 }}>Submit Another</button>
            </div>
          ) : (
            <>
              <input style={inp} placeholder="Your Name *" value={form.name} onChange={e => set('name', e.target.value)} onFocus={e => { e.target.style.borderColor='var(--accent)'; e.target.style.boxShadow='0 0 0 3px rgba(79,70,229,0.1)'; }} onBlur={e => { e.target.style.borderColor='var(--border)'; e.target.style.boxShadow='none'; }} />
              <input style={inp} placeholder="Your Email" value={form.email} onChange={e => set('email', e.target.value)} onFocus={e => { e.target.style.borderColor='var(--accent)'; e.target.style.boxShadow='0 0 0 3px rgba(79,70,229,0.1)'; }} onBlur={e => { e.target.style.borderColor='var(--border)'; e.target.style.boxShadow='none'; }} />
              <select style={{ ...inp, appearance: 'none' }} value={form.issue} onChange={e => set('issue', e.target.value)}>
                <option value="">Select Issue Type</option>
                <option>Academic Support</option>
                <option>Technical Issue</option>
                <option>General Feedback</option>
                <option>Attendance Query</option>
                <option>Other</option>
              </select>
              <textarea style={{ ...inp, height: 80, resize: 'none' }} placeholder="Your message *" value={form.message} onChange={e => set('message', e.target.value)} onFocus={e => { e.target.style.borderColor='var(--accent)'; e.target.style.boxShadow='0 0 0 3px rgba(79,70,229,0.1)'; }} onBlur={e => { e.target.style.borderColor='var(--border)'; e.target.style.boxShadow='none'; }} />
              <button onClick={submitFeedback} disabled={loading || !form.name || !form.message} style={{ width: '100%', padding: 12, borderRadius: 'var(--radius-sm)', border: 'none', background: (!form.name || !form.message) ? 'var(--bg3)' : 'linear-gradient(135deg, var(--accent), var(--accent2))', color: (!form.name || !form.message) ? 'var(--text3)' : '#fff', fontSize: 14, fontWeight: 700, cursor: (!form.name || !form.message) ? 'not-allowed' : 'pointer', transition: 'all 0.2s' }}>
                {loading ? 'Submitting...' : 'Submit Feedback'}
              </button>
            </>
          )}
        </div>
      </div>

      <div style={{ background: 'var(--card)', borderRadius: 'var(--radius)', border: '1px solid var(--border)', padding: 24, boxShadow: 'var(--shadow)' }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text2)', marginBottom: 16, textTransform: 'uppercase', letterSpacing: 1 }}>Risk Zone Reference Guide</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14 }}>
          {[
            { label: 'HIGH Risk Zone',   desc: 'Attendance < 60% OR CGPA < 2.0 OR Backlogs > 3', r: 'HIGH',   action: 'Immediate counseling required' },
            { label: 'MEDIUM Risk Zone', desc: 'Attendance < 75% OR CGPA < 2.8 OR Backlogs > 1', r: 'MEDIUM', action: 'Monitor and improve performance' },
            { label: 'LOW Risk Zone',    desc: 'Attendance ≥ 75% AND CGPA ≥ 2.8 AND Backlogs = 0', r: 'LOW',    action: 'Keep up the excellent work!' },
          ].map(z => (
            <div key={z.label} style={{ padding: '18px 20px', borderRadius: 'var(--radius-sm)', background: riskBg(z.r), border: `1px solid ${riskBorder(z.r)}` }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: riskColor(z.r), marginBottom: 8 }}>{z.label}</div>
              <div style={{ fontSize: 12, color: 'var(--text2)', lineHeight: 1.6, marginBottom: 10 }}>{z.desc}</div>
              <div style={{ fontSize: 11, fontWeight: 700, color: riskColor(z.r), padding: '4px 10px', borderRadius: 20, background: 'rgba(255,255,255,0.5)', display: 'inline-block' }}>{z.action}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}