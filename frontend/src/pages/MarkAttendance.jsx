import React, { useState, useEffect } from 'react';
import { Save } from 'lucide-react';
import api from '../services/api';

const MarkAttendance = () => {
  const [students, setStudents] = useState([]);
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().split('T')[0]);
  const [records, setRecords] = useState({});
  const [banner, setBanner] = useState({ show: false, message: '', type: 'success' });

  useEffect(() => {
    fetchData();
  }, [attendanceDate]);

  // ── Helper ────────────────────────────────────────────────────────────────

  // Show a coloured banner below the Save button that auto-hides after 3 s
  const showBanner = (message, type = 'success') => {
    setBanner({ show: true, message, type });
    setTimeout(() => setBanner({ show: false, message: '', type: 'success' }), 3000);
  };

  // ── API calls ─────────────────────────────────────────────────────────────

  const fetchData = async () => {
    try {
      const studentsRes = await api.get('/students');
      setStudents(studentsRes.data);

      const attRes = await api.get(`/attendance/date/${attendanceDate}`);

      const existing = {};
      if (attRes.data && attRes.data.length > 0) {
        // Date already has records — load them
        attRes.data.forEach(r => { existing[r.StudentId] = r.status; });
      } else {
        // No records yet — default everyone to Present
        studentsRes.data.forEach(s => { existing[s.id] = 'Present'; });
      }
      setRecords(existing);
    } catch (error) {
      showBanner('Failed to load attendance data', 'error');
    }
  };

  const handleStatusChange = (studentId, status) => {
    setRecords(prev => ({ ...prev, [studentId]: status }));
  };

  const handleSave = async () => {
    if (students.length === 0) {
      showBanner('No students found. Please add students first.', 'error');
      return;
    }
    try {
      const dataToSave = Object.keys(records).map(studentId => ({
        studentId: parseInt(studentId),
        status: records[studentId],
      }));

      await api.post('/attendance', { date: attendanceDate, records: dataToSave });
      showBanner('Attendance saved successfully!');
    } catch (error) {
      showBanner(error.response?.data?.message || 'Failed to save attendance', 'error');
    }
  };

  // ── Derived counts — computed from records, update instantly on every click ──
  const presentCount = Object.values(records).filter(s => s === 'Present').length;
  const absentCount  = Object.values(records).filter(s => s === 'Absent').length;

  // ── UI ────────────────────────────────────────────────────────────────────

  return (
    <div>
      <div className="topbar">
        <h1 className="page-title">Mark Attendance</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <input
            type="date" className="input-field" value={attendanceDate}
            onChange={(e) => setAttendanceDate(e.target.value)}
            style={{ width: 'auto' }}
          />
          <button className="btn" onClick={handleSave}>
            <Save size={18} /> Save Attendance
          </button>
        </div>
      </div>

      {/* Inline banner — appears here instead of an alert() popup */}
      {banner.show && (
        <div style={{
          marginBottom: '1.5rem', padding: '0.9rem 1.25rem', borderRadius: '10px',
          background: banner.type === 'success' ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)',
          border: `1px solid ${banner.type === 'success' ? 'var(--success)' : 'var(--danger)'}`,
          color: banner.type === 'success' ? 'var(--success)' : 'var(--danger)',
          fontWeight: 500,
        }}>
          {banner.type === 'success' ? '✓' : '✕'} {banner.message}
        </div>
      )}

      {/* Live Present / Absent / Total counter — only shown when students exist */}
      {students.length > 0 && (
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
          <div className="glass-panel" style={{ padding: '1rem 1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--success)', display: 'inline-block', flexShrink: 0 }} />
            <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Present</span>
            <span style={{ fontWeight: '700', fontSize: '1.4rem', color: 'var(--success)' }}>{presentCount}</span>
          </div>
          <div className="glass-panel" style={{ padding: '1rem 1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--danger)', display: 'inline-block', flexShrink: 0 }} />
            <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Absent</span>
            <span style={{ fontWeight: '700', fontSize: '1.4rem', color: 'var(--danger)' }}>{absentCount}</span>
          </div>
          <div className="glass-panel" style={{ padding: '1rem 1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--primary-color)', display: 'inline-block', flexShrink: 0 }} />
            <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Total</span>
            <span style={{ fontWeight: '700', fontSize: '1.4rem' }}>{students.length}</span>
          </div>
        </div>
      )}

      <div className="glass-panel" style={{ padding: '1.5rem', overflowX: 'auto' }}>
        <table>
          <thead>
            <tr>
              <th>Roll No</th>
              <th>Name</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {students.length === 0 ? (
              <tr>
                <td colSpan="3" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                  No students found. Add students first.
                </td>
              </tr>
            ) : (
              students.map(student => (
                <tr key={student.id}>
                  <td>{student.rollNo}</td>
                  <td>{student.name}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '1rem' }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                        <input
                          type="radio" name={`status-${student.id}`}
                          checked={records[student.id] === 'Present'}
                          onChange={() => handleStatusChange(student.id, 'Present')}
                        />
                        <span style={{ color: records[student.id] === 'Present' ? 'var(--success)' : 'inherit' }}>Present</span>
                      </label>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                        <input
                          type="radio" name={`status-${student.id}`}
                          checked={records[student.id] === 'Absent'}
                          onChange={() => handleStatusChange(student.id, 'Absent')}
                        />
                        <span style={{ color: records[student.id] === 'Absent' ? 'var(--danger)' : 'inherit' }}>Absent</span>
                      </label>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default MarkAttendance;
