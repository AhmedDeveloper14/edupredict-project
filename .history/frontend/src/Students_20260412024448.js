import React, { useState, useEffect, useCallback } from 'react';

const API = 'http://localhost:5000';
const H = t => ({ Authorization: `Bearer ${t}` });

function RiskBadge({ risk }) {
  const s = { HIGH: ['rgba(248,81,73,0.15)','#f85149','rgba(248,81,73,0.3)'], MEDIUM: ['rgba(210,153,34,0.15)','#d29922','rgba(210,153,34,0.3)'], LOW: ['rgba(63,185,80,0.15)','#3fb950','rgba(63,185,80,0.3)'] }[risk] || ['var(--bg3)','var(--text2)','var(--border)'];
  return <span style={{ padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, background: s[0], color: s[1], border: `1px solid ${s[2]}`, textTransform: 'uppercase', letterSpacing: 0.5 }}>{risk}</span>;
}

export default function Students({ token, role }) {
  const [students, setStudents] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [program, setProgram] = useState('');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchStudents = useCallback(() => {
    setLoading(true);
    let url = `${API}/api/students?page=${page}&per_page=25`;
    if (filter) url += `&risk=${filter}`;
    if (program) url += `&program=${encodeURIComponent(program)}`;
    if (debouncedSearch) url += `&search=${debouncedSearch}`;
    fetch(url, { headers: H(token) })
      .then(r => r.json())
      .then(d => { setStudents(d.students || []); setTotal(d.total || 0); setLoading(false); })
      .catch(() => setLoading(false));
  }, [token, filter, program, page, debouncedSearch]);

  useEffect(() => { fetchStudents(); }, [fetchStudents]);

  const openDetail = async id => {
    setDetailLoading(true); setSelected(null);
    const res = await fetch(`${API}/api/students/${id}`, { headers: H(token) });
    const data = await res.json();
    setSelected(data); setDetailLoading(false);
  };

  const inp = { padding: '9px 14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', background: 'var(--bg3)', color: 'var(--text)', fontSize: 13, outline: 'none' };

  return (
    <div style={{ padding: 32 }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 26, fontWeight: 700, marginBottom: 4 }}>Students</h1>
        <p style={{ fontSize: 14, color: 'var(--text2)' }}>{total.toLocaleString()} total students in system</p>
      </div>

      <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' }}>
        <input
          style={{ ...inp, width: 200 }}
          placeholder="Search by ID..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          onFocus={e => e.target.style.borderColor = 'var(--accent)'}
          onBlur={e => e.target.style.borderColor = 'var(--border)'}
        />
        <select style={inp} value={filter} onChange={e => { setFilter(e.target.value); setPage(1); }}>
          <option value="">All Risk Levels</option>
          <option value="HIGH">High Risk</option>
          <option value="MEDIUM">Medium Risk</option>
          <option value="LOW">Low Risk</option>
        </select>
        <select style={inp} value={program} onChange={e => { setProgram(e.target.value); setPage(1); }}>
          <option value="">All Programs</option>
          <option>Computer Science</option>
          <option>Data Science</option>
          <option>Information Technology</option>
          <option>Software Engineering</option>
        </select>
        <button onClick={() => { setFilter(''); setProgram(''); setSearch(''); setPage(1); }} style={{ ...inp, cursor: 'pointer', color: 'var(--text2)' }}>Reset</button>
        <span style={{ marginLeft: 'auto', fontSize: 13, color: 'var(--text2)' }}>
          {debouncedSearch ? `Found ${total} results` : `Showing ${students.length} of ${total}`}
        </span>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 80, color: 'var(--text2)' }}>Loading students...</div>
      ) : students.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 80, color: 'var(--text2)' }}>
          <div style={{ fontSize: 40, marginBottom: 16 }}>◎</div>
          <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>No students found</div>
          <p style={{ fontSize: 13 }}>Try a different search or reset filters</p>
        </div>
      ) : (
        <div style={{ background: 'var(--card)', borderRadius: 'var(--radius)', border: '1px solid var(--border)', overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--bg3)' }}>
                  {['Student ID','Program','Sem','CGPA','Attendance','Backlogs','LMS','Assign Score','Risk'].map(h => (
                    <th key={h} style={{ padding: '11px 14px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: 1, borderBottom: '1px solid var(--border)', whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {students.map((s, i) => (
                  <tr key={s.student_id} onClick={() => openDetail(s.student_id)}
                    style={{ borderBottom: '1px solid var(--border)', cursor: 'pointer', background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)', transition: 'background 0.15s' }}
                    onMouseOver={e => e.currentTarget.style.background = 'rgba(56,139,253,0.06)'}
                    onMouseOut={e => e.currentTarget.style.background = i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)'}
                  >
                    <td style={{ padding: '10px 14px', fontSize: 12, fontFamily: 'var(--mono)', color: 'var(--accent2)' }}>{s.student_id}</td>
                    <td style={{ padding: '10px 14px', fontSize: 13 }}>{s.program}</td>
                    <td style={{ padding: '10px 14px', fontSize: 13, color: 'var(--text2)' }}>{s.semester}</td>
                    <td style={{ padding: '10px 14px', fontSize: 13, fontFamily: 'var(--mono)', color: s.cgpa < 2 ? 'var(--red)' : s.cgpa < 2.8 ? 'var(--yellow)' : 'var(--text)' }}>{s.cgpa}</td>
                    <td style={{ padding: '10px 14px', fontSize: 13, fontFamily: 'var(--mono)', color: s.attendance_percentage < 60 ? 'var(--red)' : s.attendance_percentage < 75 ? 'var(--yellow)' : 'var(--text)' }}>{s.attendance_percentage}%</td>
                    <td style={{ padding: '10px 14px', fontSize: 13, fontFamily: 'var(--mono)', color: s.previous_backlogs > 3 ? 'var(--red)' : s.previous_backlogs > 1 ? 'var(--yellow)' : 'var(--text)' }}>{s.previous_backlogs}</td>
                    <td style={{ padding: '10px 14px', fontSize: 13, fontFamily: 'var(--mono)', color: 'var(--text2)' }}>{s.lms_logins}</td>
                    <td style={{ padding: '10px 14px', fontSize: 13, fontFamily: 'var(--mono)' }}>{s.assignment_score}</td>
                    <td style={{ padding: '10px 14px' }}><RiskBadge risk={s.dropout_risk} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', borderTop: '1px solid var(--border)' }}>
            <span style={{ fontSize: 13, color: 'var(--text2)' }}>Page {page}</span>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => setPage(p => Math.max(1, p-1))} disabled={page === 1} style={{ padding: '6px 14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', background: 'transparent', color: page === 1 ? 'var(--text3)' : 'var(--text)', fontSize: 13, cursor: page === 1 ? 'not-allowed' : 'pointer' }}>← Prev</button>
              <button onClick={() => setPage(p => p+1)} disabled={students.length < 25} style={{ padding: '6px 14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', background: 'transparent', color: students.length < 25 ? 'var(--text3)' : 'var(--text)', fontSize: 13, cursor: students.length < 25 ? 'not-allowed' : 'pointer' }}>Next →</button>
            </div>
          </div>
        </div>
      )}

      {(selected || detailLoading) && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }} onClick={() => { setSelected(null); setDetailLoading(false); }}>
          <div style={{ background: 'var(--card)', borderRadius: 'var(--radius)', border: '1px solid var(--border)', padding: 32, width: 520, maxHeight: '85vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
            {detailLoading && <div style={{ textAlign: 'center', padding: 48, color: 'var(--text2)' }}>Loading student data...</div>}
            {selected && !detailLoading && (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
                  <div>
                    <div style={{ fontSize: 20, fontWeight: 700, fontFamily: 'var(--mono)', color: 'var(--accent2)', marginBottom: 4 }}>{selected.student_id}</div>
                    <div style={{ fontSize: 13, color: 'var(--text2)' }}>{selected.program} • Semester {selected.semester} • Age {selected.age}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <RiskBadge risk={selected.predicted_risk || selected.dropout_risk} />
                    <div style={{ fontSize: 10, color: 'var(--text3)', marginTop: 4 }}>ML Prediction</div>
                  </div>
                </div>

                {selected.risk_probability_high !== undefined && (
                  <div style={{ background: 'var(--bg3)', borderRadius: 'var(--radius-sm)', padding: '16px 18px', marginBottom: 20 }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text2)', marginBottom: 12, textTransform: 'uppercase', letterSpacing: 1 }}>Risk Probability Breakdown</div>
                    {[['High', selected.risk_probability_high, 'var(--red)'], ['Medium', selected.risk_probability_medium, 'var(--yellow)'], ['Low', selected.risk_probability_low, 'var(--green)']].map(([label, val, color]) => (
                      <div key={label} style={{ marginBottom: 10 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                          <span style={{ fontSize: 12, color: 'var(--text2)' }}>{label} Risk</span>
                          <span style={{ fontSize: 12, fontWeight: 700, color, fontFamily: 'var(--mono)' }}>{val}%</span>
                        </div>
                        <div style={{ height: 6, background: 'var(--bg2)', borderRadius: 3, overflow: 'hidden' }}>
                          <div style={{ height: '100%', width: `${val}%`, background: color, borderRadius: 3, transition: 'width 0.6s ease' }} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 20 }}>
                  {[
                    ['CGPA', selected.cgpa],
                    ['Attendance', `${selected.attendance_percentage}%`],
                    ['Backlogs', selected.previous_backlogs],
                    ['LMS Logins', selected.lms_logins],
                    ['Assignment Score', selected.assignment_score],
                    ['Gender', selected.gender],
                    ['Family Income', selected.family_income],
                    ['Location', selected.location],
                    ['Parent Education', selected.parent_education],
                    ['Program', selected.program],
                  ].map(([label, val]) => (
                    <div key={label} style={{ background: 'var(--bg3)', borderRadius: 'var(--radius-sm)', padding: '10px 14px' }}>
                      <div style={{ fontSize: 10, color: 'var(--text3)', marginBottom: 3, textTransform: 'uppercase', letterSpacing: 0.5 }}>{label}</div>
                      <div style={{ fontSize: 14, fontWeight: 600 }}>{val}</div>
                    </div>
                  ))}
                </div>

                <button onClick={() => setSelected(null)} style={{ width: '100%', padding: 10, borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', background: 'transparent', color: 'var(--text2)', fontSize: 14, cursor: 'pointer' }}
                  onMouseOver={e => e.target.style.borderColor = 'var(--accent)'}
                  onMouseOut={e => e.target.style.borderColor = 'var(--border)'}
                >Close</button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}