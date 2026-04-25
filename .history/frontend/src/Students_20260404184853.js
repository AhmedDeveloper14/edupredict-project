import React, { useState, useEffect, useCallback } from 'react';

const API = 'http://localhost:5000';
const authH = t => ({ Authorization: `Bearer ${t}` });

const riskBadge = (risk) => {
  const styles = {
    HIGH: { bg: 'rgba(248,81,73,0.15)', color: '#f85149', border: 'rgba(248,81,73,0.3)' },
    MEDIUM: { bg: 'rgba(210,153,34,0.15)', color: '#d29922', border: 'rgba(210,153,34,0.3)' },
    LOW: { bg: 'rgba(63,185,80,0.15)', color: '#3fb950', border: 'rgba(63,185,80,0.3)' },
  };
  const s = styles[risk] || styles.LOW;
  return (
    <span style={{
      padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700,
      background: s.bg, color: s.color, border: `1px solid ${s.border}`,
      textTransform: 'uppercase', letterSpacing: 0.5
    }}>{risk}</span>
  );
};

export default function Students({ token }) {
  const [students, setStudents] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [program, setProgram] = useState('');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const fetchStudents = useCallback(() => {
    setLoading(true);
    let url = `${API}/api/students?page=${page}&per_page=20`;
    if (filter) url += `&risk=${filter}`;
    if (program) url += `&program=${encodeURIComponent(program)}`;
    fetch(url, { headers: authH(token) })
      .then(r => r.json())
      .then(d => { setStudents(d.students || []); setTotal(d.total || 0); setLoading(false); })
      .catch(() => setLoading(false));
  }, [token, filter, program, page]);

  useEffect(() => { fetchStudents(); }, [fetchStudents]);

  const openDetail = async (id) => {
    setDetailLoading(true); setSelected(null);
    const res = await fetch(`${API}/api/students/${id}`, { headers: authH(token) });
    const data = await res.json();
    setSelected(data); setDetailLoading(false);
  };

  const inputStyle = { padding: '9px 14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', background: 'var(--bg3)', color: 'var(--text)', fontSize: 13, outline: 'none' };

  return (
    <div style={{ padding: '32px' }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 26, fontWeight: 700, marginBottom: 6 }}>Students</h1>
        <p style={{ fontSize: 14, color: 'var(--text2)' }}>Total: {total.toLocaleString()} students</p>
      </div>

      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
        <select style={inputStyle} value={filter} onChange={e => { setFilter(e.target.value); setPage(1); }}>
          <option value="">All Risk Levels</option>
          <option value="HIGH">High Risk</option>
          <option value="MEDIUM">Medium Risk</option>
          <option value="LOW">Low Risk</option>
        </select>
        <select style={inputStyle} value={program} onChange={e => { setProgram(e.target.value); setPage(1); }}>
          <option value="">All Programs</option>
          <option>Computer Science</option>
          <option>Data Science</option>
          <option>Information Technology</option>
          <option>Software Engineering</option>
        </select>
        <button onClick={() => { setFilter(''); setProgram(''); setPage(1); }} style={{
          ...inputStyle, cursor: 'pointer', color: 'var(--text2)', border: '1px solid var(--border)'
        }}>Reset</button>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 80, color: 'var(--text2)' }}>Loading students...</div>
      ) : (
        <div style={{ background: 'var(--card)', borderRadius: 'var(--radius)', border: '1px solid var(--border)', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'var(--bg3)' }}>
                {['ID', 'Program', 'Semester', 'CGPA', 'Attendance', 'Backlogs', 'Risk'].map(h => (
                  <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: 1, borderBottom: '1px solid var(--border)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {students.map((s, i) => (
                <tr key={s.student_id} onClick={() => openDetail(s.student_id)} style={{
                  borderBottom: '1px solid var(--border)', cursor: 'pointer',
                  background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)',
                  transition: 'background 0.15s'
                }}
                  onMouseOver={e => e.currentTarget.style.background = 'rgba(56,139,253,0.06)'}
                  onMouseOut={e => e.currentTarget.style.background = i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)'}
                >
                  <td style={{ padding: '11px 16px', fontSize: 13, fontFamily: 'var(--mono)', color: 'var(--accent2)' }}>{s.student_id}</td>
                  <td style={{ padding: '11px 16px', fontSize: 13 }}>{s.program}</td>
                  <td style={{ padding: '11px 16px', fontSize: 13, color: 'var(--text2)' }}>Sem {s.semester}</td>
                  <td style={{ padding: '11px 16px', fontSize: 13, fontFamily: 'var(--mono)' }}>{s.cgpa}</td>
                  <td style={{ padding: '11px 16px', fontSize: 13, fontFamily: 'var(--mono)' }}>{s.attendance_percentage}%</td>
                  <td style={{ padding: '11px 16px', fontSize: 13, fontFamily: 'var(--mono)', color: s.previous_backlogs > 2 ? 'var(--red)' : 'var(--text)' }}>{s.previous_backlogs}</td>
                  <td style={{ padding: '11px 16px' }}>{riskBadge(s.dropout_risk)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 16px', borderTop: '1px solid var(--border)' }}>
            <span style={{ fontSize: 13, color: 'var(--text2)' }}>Page {page} — showing {students.length} of {total}</span>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} style={{ padding: '7px 14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', background: 'transparent', color: page === 1 ? 'var(--text3)' : 'var(--text)', fontSize: 13, cursor: page === 1 ? 'not-allowed' : 'pointer' }}>← Prev</button>
              <button onClick={() => setPage(p => p + 1)} disabled={students.length < 20} style={{ padding: '7px 14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', background: 'transparent', color: students.length < 20 ? 'var(--text3)' : 'var(--text)', fontSize: 13, cursor: students.length < 20 ? 'not-allowed' : 'pointer' }}>Next →</button>
            </div>
          </div>
        </div>
      )}

      {(selected || detailLoading) && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }} onClick={() => setSelected(null)}>
          <div style={{ background: 'var(--card)', borderRadius: 'var(--radius)', border: '1px solid var(--border)', padding: 32, width: 500, maxHeight: '80vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
            {detailLoading ? (
              <div style={{ textAlign: 'center', padding: 40, color: 'var(--text2)' }}>Loading...</div>
            ) : selected && (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
                  <div>
                    <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>{selected.student_id}</div>
                    <div style={{ fontSize: 13, color: 'var(--text2)' }}>{selected.program} • Semester {selected.semester}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    {riskBadge(selected.predicted_risk || selected.dropout_risk)}
                    <div style={{ fontSize: 11, color: 'var(--text2)', marginTop: 4 }}>ML Prediction</div>
                  </div>
                </div>

                {selected.risk_probability_high !== undefined && (
                  <div style={{ marginBottom: 24 }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text2)', marginBottom: 12, textTransform: 'uppercase', letterSpacing: 1 }}>Risk Probabilities</div>
                    {[
                      { label: 'High', val: selected.risk_probability_high, color: 'var(--red)' },
                      { label: 'Medium', val: selected.risk_probability_medium, color: 'var(--yellow)' },
                      { label: 'Low', val: selected.risk_probability_low, color: 'var(--green)' },
                    ].map(r => (
                      <div key={r.label} style={{ marginBottom: 8 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                          <span style={{ fontSize: 12, color: 'var(--text2)' }}>{r.label}</span>
                          <span style={{ fontSize: 12, fontWeight: 600, color: r.color, fontFamily: 'var(--mono)' }}>{r.val}%</span>
                        </div>
                        <div style={{ height: 6, background: 'var(--bg3)', borderRadius: 3, overflow: 'hidden' }}>
                          <div style={{ height: '100%', width: `${r.val}%`, background: r.color, borderRadius: 3, transition: 'width 0.5s' }} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  {[
                    ['CGPA', selected.cgpa],
                    ['Attendance', `${selected.attendance_percentage}%`],
                    ['Backlogs', selected.previous_backlogs],
                    ['LMS Logins', selected.lms_logins],
                    ['Assignment Score', selected.assignment_score],
                    ['Age', selected.age],
                    ['Gender', selected.gender],
                    ['Income Level', selected.family_income],
                    ['Location', selected.location],
                    ['Parent Education', selected.parent_education],
                  ].map(([label, val]) => (
                    <div key={label} style={{ background: 'var(--bg3)', borderRadius: 'var(--radius-sm)', padding: '10px 14px' }}>
                      <div style={{ fontSize: 11, color: 'var(--text2)', marginBottom: 3 }}>{label}</div>
                      <div style={{ fontSize: 14, fontWeight: 600, fontFamily: 'var(--mono)' }}>{val}</div>
                    </div>
                  ))}
                </div>

                <button onClick={() => setSelected(null)} style={{ width: '100%', marginTop: 20, padding: '10px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', background: 'transparent', color: 'var(--text2)', fontSize: 14, cursor: 'pointer' }}>Close</button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}