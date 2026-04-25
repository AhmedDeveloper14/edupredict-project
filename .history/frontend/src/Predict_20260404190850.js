import React, { useState } from 'react';

const API = 'http://localhost:5000';
const H = t => ({ Authorization: `Bearer ${t}`, 'Content-Type': 'application/json' });

const FIELDS = [
  { label: 'CGPA', key: 'cgpa', type: 'number', min: 0, max: 4, step: 0.1, default: '2.5' },
  { label: 'Attendance %', key: 'attendance_percentage', type: 'number', min: 0, max: 100, step: 1, default: '65' },
  { label: 'Previous Backlogs', key: 'previous_backlogs', type: 'number', min: 0, max: 10, step: 1, default: '2' },
  { label: 'LMS Logins', key: 'lms_logins', type: 'number', min: 0, max: 300, step: 1, default: '30' },
  { label: 'Assignment Score', key: 'assignment_score', type: 'number', min: 0, max: 100, step: 1, default: '55' },
  { label: 'Age', key: 'age', type: 'number', min: 16, max: 35, step: 1, default: '20' },
  { label: 'Semester', key: 'semester', type: 'number', min: 1, max: 8, step: 1, default: '3' },
];

const SELECTS = [
  { label: 'Gender', key: 'gender', options: ['Male', 'Female'], default: 'Male' },
  { label: 'Program', key: 'program', options: ['Computer Science','Data Science','Information Technology','Software Engineering'], default: 'Computer Science' },
  { label: 'Family Income', key: 'family_income', options: ['Low','Medium','High'], default: 'Low' },
  { label: 'Location', key: 'location', options: ['Urban','Semi-Urban','Rural'], default: 'Urban' },
  { label: 'Parent Education', key: 'parent_education', options: ['High School','Graduate','Post Graduate'], default: 'High School' },
];

const initForm = () => {
  const f = {};
  FIELDS.forEach(x => f[x.key] = x.default);
  SELECTS.forEach(x => f[x.key] = x.default);
  return f;
};

export default function Predict({ token }) {
  const [form, setForm] = useState(initForm());
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const predict = async () => {
    setLoading(true); setResult(null); setError('');
    try {
      const payload = { ...form };
      FIELDS.forEach(f => {
        if (f.step === 1) payload[f.key] = parseInt(form[f.key]);
        else payload[f.key] = parseFloat(form[f.key]);
      });
      const res = await fetch(`${API}/api/predict`, {
        method: 'POST', headers: H(token), body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.ok) setResult(data);
      else setError('Prediction failed. Try again.');
    } catch {
      setError('Cannot reach backend. Make sure Flask server is running.');
    }
    setLoading(false);
  };

  const reset = () => { setForm(initForm()); setResult(null); setError(''); };

  const inp = { width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', background: 'var(--bg3)', color: 'var(--text)', fontSize: 14, outline: 'none', transition: 'border-color 0.2s' };
  const lbl = { fontSize: 11, fontWeight: 700, color: 'var(--text2)', display: 'block', marginBottom: 5, textTransform: 'uppercase', letterSpacing: 1 };

  const riskColor = { HIGH: 'var(--red)', MEDIUM: 'var(--yellow)', LOW: 'var(--green)' };
  const riskBg = { HIGH: 'rgba(248,81,73,0.08)', MEDIUM: 'rgba(210,153,34,0.08)', LOW: 'rgba(63,185,80,0.08)' };
  const riskBorder = { HIGH: 'rgba(248,81,73,0.25)', MEDIUM: 'rgba(210,153,34,0.25)', LOW: 'rgba(63,185,80,0.25)' };

  return (
    <div style={{ padding: 32, maxWidth: 1000 }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 26, fontWeight: 700, marginBottom: 4 }}>Predict Dropout Risk</h1>
        <p style={{ fontSize: 14, color: 'var(--text2)' }}>Enter student details — ML model will predict dropout probability instantly</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        <div>
          <div style={{ background: 'var(--card)', borderRadius: 'var(--radius)', border: '1px solid var(--border)', padding: 24, marginBottom: 18 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text2)', marginBottom: 18, textTransform: 'uppercase', letterSpacing: 1 }}>Academic Details</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              {FIELDS.map(f => (
                <div key={f.key}>
                  <label style={lbl}>{f.label}</label>
                  <input type={f.type} min={f.min} max={f.max} step={f.step} style={inp}
                    value={form[f.key]} onChange={e => set(f.key, e.target.value)}
                    onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                    onBlur={e => e.target.style.borderColor = 'var(--border)'} />
                </div>
              ))}
            </div>
          </div>

          <div style={{ background: 'var(--card)', borderRadius: 'var(--radius)', border: '1px solid var(--border)', padding: 24 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text2)', marginBottom: 18, textTransform: 'uppercase', letterSpacing: 1 }}>Student Profile</div>
            <div style={{ display: 'grid', gap: 14 }}>
              {SELECTS.map(s => (
                <div key={s.key}>
                  <label style={lbl}>{s.label}</label>
                  <select style={{ ...inp, appearance: 'none' }} value={form[s.key]} onChange={e => set(s.key, e.target.value)}
                    onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                    onBlur={e => e.target.style.borderColor = 'var(--border)'}>
                    {s.options.map(o => <option key={o}>{o}</option>)}
                  </select>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div>
          <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
            <button onClick={predict} disabled={loading} style={{
              flex: 1, padding: 14, borderRadius: 'var(--radius-sm)', border: 'none',
              background: loading ? 'var(--bg3)' : 'var(--accent)', color: '#fff',
              fontSize: 15, fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer', transition: 'all 0.2s'
            }}>{loading ? 'Analyzing...' : '◎  Run Prediction'}</button>
            <button onClick={reset} style={{ padding: '14px 18px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', background: 'transparent', color: 'var(--text2)', fontSize: 14, cursor: 'pointer' }}>Reset</button>
          </div>

          {error && (
            <div style={{ padding: '12px 16px', borderRadius: 'var(--radius-sm)', marginBottom: 16, background: 'rgba(248,81,73,0.1)', border: '1px solid rgba(248,81,73,0.3)', color: 'var(--red)', fontSize: 13 }}>{error}</div>
          )}

          {!result && !loading && (
            <div style={{ background: 'var(--card)', borderRadius: 'var(--radius)', border: '1px solid var(--border)', padding: 40, textAlign: 'center' }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>◎</div>
              <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>Ready to Predict</div>
              <p style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.6 }}>Fill in student details on the left and click Run Prediction to get an instant ML-powered dropout risk assessment.</p>
            </div>
          )}

          {result && (
            <div style={{ background: riskBg[result.predicted_risk], borderRadius: 'var(--radius)', border: `1px solid ${riskBorder[result.predicted_risk]}`, padding: 28 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text2)', marginBottom: 12, textTransform: 'uppercase', letterSpacing: 1 }}>Prediction Result</div>
              <div style={{ fontSize: 40, fontWeight: 800, color: riskColor[result.predicted_risk], marginBottom: 4, fontFamily: 'var(--mono)', letterSpacing: -1 }}>{result.predicted_risk}</div>
              <div style={{ fontSize: 14, color: 'var(--text2)', marginBottom: 24 }}>Dropout Risk Level</div>

              <div style={{ marginBottom: 8, fontSize: 11, fontWeight: 700, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: 1 }}>Probability Breakdown</div>
              {[['High Risk', result.risk_probability_high, 'var(--red)'], ['Medium Risk', result.risk_probability_medium, 'var(--yellow)'], ['Low Risk', result.risk_probability_low, 'var(--green)']].map(([label, val, color]) => (
                <div key={label} style={{ marginBottom: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                    <span style={{ fontSize: 13, color: 'var(--text2)' }}>{label}</span>
                    <span style={{ fontSize: 13, fontWeight: 700, color, fontFamily: 'var(--mono)' }}>{val}%</span>
                  </div>
                  <div style={{ height: 8, background: 'rgba(255,255,255,0.07)', borderRadius: 4, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${val}%`, background: color, borderRadius: 4, transition: 'width 0.7s ease' }} />
                  </div>
                </div>
              ))}

              <div style={{ marginTop: 20, padding: '14px 16px', borderRadius: 'var(--radius-sm)', background: 'rgba(0,0,0,0.2)' }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text2)', marginBottom: 6 }}>Recommendation</div>
                <p style={{ fontSize: 13, color: 'var(--text)', lineHeight: 1.6 }}>
                  {result.predicted_risk === 'HIGH' && 'Immediate intervention required. Schedule counseling session and review academic support options.'}
                  {result.predicted_risk === 'MEDIUM' && 'Monitor closely. Consider proactive outreach and academic guidance to prevent escalation.'}
                  {result.predicted_risk === 'LOW' && 'Student is performing well. Continue regular monitoring and engagement.'}
                </p>
              </div>
            </div>
          )}

          <div style={{ marginTop: 18, background: 'var(--card)', borderRadius: 'var(--radius)', border: '1px solid var(--border)', padding: 20 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text2)', marginBottom: 12, textTransform: 'uppercase', letterSpacing: 1 }}>Model Info</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {[['Algorithm','Random Forest'],['Accuracy','99.8%'],['Training Data','4,000 students'],['Features Used','12 variables']].map(([k,v]) => (
                <div key={k} style={{ background: 'var(--bg3)', borderRadius: 'var(--radius-sm)', padding: '8px 12px' }}>
                  <div style={{ fontSize: 10, color: 'var(--text3)', marginBottom: 2 }}>{k}</div>
                  <div style={{ fontSize: 13, fontWeight: 600, fontFamily: 'var(--mono)' }}>{v}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}