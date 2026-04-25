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
  
  // NEW: Add Student Form State
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    student_id: '',
    name: '',
    program: 'Computer Science',
    semester: 1,
    cgpa: '',
    attendance_percentage: '',
    previous_backlogs: 0,
    lms_logins: 0,
    assignment_score: '',
    gender: 'Male',
    family_income: 'Medium',
    location: 'Urban',
    parent_education: 'Bachelor',
    age: ''
  });
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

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

  // NEW: Handle Form Input Change
  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'semester' || name === 'previous_backlogs' || name === 'lms_logins' || name === 'age' 
        ? parseInt(value) || 0 
        : name === 'cgpa' || name === 'attendance_percentage' || name === 'assignment_score'
        ? parseFloat(value) || ''
        : value
    }));
  };

  // NEW: Handle Form Submit
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    // Validation
    if (!formData.student_id.trim()) { setFormError('Student ID required'); return; }
    if (!formData.name.trim()) { setFormError('Student Name required'); return; }
    if (formData.cgpa === '' || formData.cgpa < 0 || formData.cgpa > 4) { setFormError('CGPA must be between 0-4'); return; }
    if (formData.attendance_percentage === '' || formData.attendance_percentage < 0 || formData.attendance_percentage > 100) { setFormError('Attendance must be 0-100%'); return; }
    if (formData.assignment_score === '' || formData.assignment_score < 0 || formData.assignment_score > 100) { setFormError('Assignment Score must be 0-100'); return; }
    if (!formData.age || formData.age < 15 || formData.age > 60) { setFormError('Age must be between 15-60'); return; }

    setFormSubmitting(true);
    try {
      const res = await fetch(`${API}/api/students`, {
        method: 'POST',
        headers: { ...H(token), 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await res.json();

      if (!res.ok) {
        setFormError(data.error || 'Failed to add student');
        setFormSubmitting(false);
        return;
      }

      setFormSuccess('Student added successfully!');
      
      // Reset form
      setTimeout(() => {
        setFormData({
          student_id: '',
          name: '',
          program: 'Computer Science',
          semester: 1,
          cgpa: '',
          attendance_percentage: '',
          previous_backlogs: 0,
          lms_logins: 0,
          assignment_score: '',
          gender: 'Male',
          family_income: 'Medium',
          location: 'Urban',
          parent_education: 'Bachelor',
          age: ''
        });
        setShowAddForm(false);
        setFormSubmitting(false);
        fetchStudents(); // Refresh list
      }, 1500);
    } catch (error) {
      setFormError('Network error: ' + error.message);
      setFormSubmitting(false);
    }
  };

  // NEW: Reset Form
  const resetForm = () => {
    setFormData({
      student_id: '',
      name: '',
      program: 'Computer Science',
      semester: 1,
      cgpa: '',
      attendance_percentage: '',
      previous_backlogs: 0,
      lms_logins: 0,
      assignment_score: '',
      gender: 'Male',
      family_income: 'Medium',
      location: 'Urban',
      parent_education: 'Bachelor',
      age: ''
    });
    setFormError('');
    setFormSuccess('');
  };

  const inp = { padding: '9px 14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', background: 'var(--bg3)', color: 'var(--text)', fontSize: 13, outline: 'none' };

  return (
    <div style={{ padding: 32 }}>
      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: 26, fontWeight: 700, marginBottom: 4 }}>Students</h1>
          <p style={{ fontSize: 14, color: 'var(--text2)' }}>{total.toLocaleString()} total students in system</p>
        </div>
        {role === 'admin' && (
          <button 
            onClick={() => { setShowAddForm(true); resetForm(); }}
            style={{ 
              padding: '10px 20px', 
              borderRadius: 'var(--radius-sm)', 
              border: 'none',
              background: '#3f85fd',
              color: 'white',
              fontSize: 14,
              fontWeight: 600,
              cursor: 'pointer'
            }}
            onMouseOver={e => e.target.style.opacity = '0.9'}
            onMouseOut={e => e.target.style.opacity = '1'}
          >
            + Add New Student
          </button>
        )}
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

      {/* EXISTING DETAIL MODAL */}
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

      {/* NEW: ADD STUDENT MODAL */}
      {showAddForm && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 101 }} onClick={() => setShowAddForm(false)}>
          <div style={{ background: 'var(--card)', borderRadius: 'var(--radius)', border: '1px solid var(--border)', padding: 32, width: 620, maxHeight: '90vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
            <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 24 }}>Add New Student</h2>

            {formError && (
              <div style={{ background: 'rgba(248,81,73,0.15)', border: '1px solid #f85149', borderRadius: 'var(--radius-sm)', padding: 12, marginBottom: 16, color: '#f85149', fontSize: 13 }}>
                {formError}
              </div>
            )}

            {formSuccess && (
              <div style={{ background: 'rgba(63,185,80,0.15)', border: '1px solid #3fb950', borderRadius: 'var(--radius-sm)', padding: 12, marginBottom: 16, color: '#3fb950', fontSize: 13 }}>
                ✓ {formSuccess}
              </div>
            )}

            <form onSubmit={handleFormSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              {/* Row 1 */}
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: 0.5 }}>Student ID *</label>
                <input type="text" name="student_id" value={formData.student_id} onChange={handleFormChange} placeholder="STU00501" style={{...inp, width: '100%'}} required />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: 0.5 }}>Name *</label>
                <input type="text" name="name" value={formData.name} onChange={handleFormChange} placeholder="Student Name" style={{...inp, width: '100%'}} required />
              </div>

              {/* Row 2 */}
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: 0.5 }}>Program *</label>
                <select name="program" value={formData.program} onChange={handleFormChange} style={{...inp, width: '100%'}}>
                  <option>Computer Science</option>
                  <option>Data Science</option>
                  <option>Information Technology</option>
                  <option>Software Engineering</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: 0.5 }}>Semester *</label>
                <select name="semester" value={formData.semester} onChange={handleFormChange} style={{...inp, width: '100%'}}>
                  {[1,2,3,4,5,6,7,8].map(s => <option key={s}>{s}</option>)}
                </select>
              </div>

              {/* Row 3 */}
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: 0.5 }}>CGPA (0-4.0) *</label>
                <input type="number" name="cgpa" value={formData.cgpa} onChange={handleFormChange} placeholder="3.5" step="0.01" min="0" max="4" style={{...inp, width: '100%'}} required />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: 0.5 }}>Attendance (0-100%) *</label>
                <input type="number" name="attendance_percentage" value={formData.attendance_percentage} onChange={handleFormChange} placeholder="85" min="0" max="100" style={{...inp, width: '100%'}} required />
              </div>

              {/* Row 4 */}
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: 0.5 }}>Previous Backlogs</label>
                <input type="number" name="previous_backlogs" value={formData.previous_backlogs} onChange={handleFormChange} placeholder="0" min="0" style={{...inp, width: '100%'}} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: 0.5 }}>LMS Logins</label>
                <input type="number" name="lms_logins" value={formData.lms_logins} onChange={handleFormChange} placeholder="0" min="0" style={{...inp, width: '100%'}} />
              </div>

              {/* Row 5 */}
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: 0.5 }}>Assignment Score (0-100) *</label>
                <input type="number" name="assignment_score" value={formData.assignment_score} onChange={handleFormChange} placeholder="75" min="0" max="100" style={{...inp, width: '100%'}} required />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: 0.5 }}>Age (15-60) *</label>
                <input type="number" name="age" value={formData.age} onChange={handleFormChange} placeholder="20" min="15" max="60" style={{...inp, width: '100%'}} required />
              </div>

              {/* Row 6 */}
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: 0.5 }}>Gender</label>
                <select name="gender" value={formData.gender} onChange={handleFormChange} style={{...inp, width: '100%'}}>
                  <option>Male</option>
                  <option>Female</option>
                  <option>Other</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: 0.5 }}>Family Income</label>
                <select name="family_income" value={formData.family_income} onChange={handleFormChange} style={{...inp, width: '100%'}}>
                  <option>Low</option>
                  <option>Medium</option>
                  <option>High</option>
                </select>
              </div>

              {/* Row 7 */}
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: 0.5 }}>Location</label>
                <select name="location" value={formData.location} onChange={handleFormChange} style={{...inp, width: '100%'}}>
                  <option>Urban</option>
                  <option>Rural</option>
                  <option>Semi-Urban</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: 0.5 }}>Parent Education</label>
                <select name="parent_education" value={formData.parent_education} onChange={handleFormChange} style={{...inp, width: '100%'}}>
                  <option>High School</option>
                  <option>Bachelor</option>
                  <option>Master</option>
                  <option>PhD</option>
                </select>
              </div>

              {/* Form Actions */}
              <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 10, marginTop: 10 }}>
                <button 
                  type="submit" 
                  disabled={formSubmitting}
                  style={{ 
                    flex: 1,
                    padding: '10px 16px', 
                    borderRadius: 'var(--radius-sm)', 
                    border: 'none',
                    background: formSubmitting ? '#999' : '#3f85fd',
                    color: 'white',
                    fontSize: 14,
                    fontWeight: 600,
                    cursor: formSubmitting ? 'not-allowed' : 'pointer'
                  }}
                >
                  {formSubmitting ? 'Adding...' : 'Add Student'}
                </button>
                <button 
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  style={{ 
                    flex: 1,
                    padding: '10px 16px', 
                    borderRadius: 'var(--radius-sm)', 
                    border: '1px solid var(--border)',
                    background: 'transparent',
                    color: 'var(--text2)',
                    fontSize: 14,
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}