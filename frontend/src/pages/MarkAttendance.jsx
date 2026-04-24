import React, { useState, useEffect } from 'react';
import { Save } from 'lucide-react';
import api from '../services/api';

const MarkAttendance = () => {
  const [students, setStudents] = useState([]);
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().split('T')[0]);
  const [records, setRecords] = useState({});

  useEffect(() => {
    fetchData();
  }, [attendanceDate]);

  const fetchData = async () => {
    try {
      // First get all students
      const studentsRes = await api.get('/students');
      setStudents(studentsRes.data);

      // Then get attendance for selected date
      const attRes = await api.get(`/attendance/date/${attendanceDate}`);
      
      // Map existing records
      const existing = {};
      if (attRes.data && attRes.data.length > 0) {
        attRes.data.forEach(r => {
          existing[r.StudentId] = r.status;
        });
      } else {
        // Default to Present if no records exist yet for today
        studentsRes.data.forEach(s => {
          existing[s.id] = 'Present';
        });
      }
      setRecords(existing);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const handleStatusChange = (studentId, status) => {
    setRecords(prev => ({
      ...prev,
      [studentId]: status
    }));
  };

  const handleSave = async () => {
    try {
      const dataToSave = Object.keys(records).map(studentId => ({
        studentId: parseInt(studentId),
        status: records[studentId]
      }));

      await api.post('/attendance', {
        date: attendanceDate,
        records: dataToSave
      });

      alert('Attendance saved successfully!');
    } catch (error) {
      alert('Error saving attendance');
    }
  };

  return (
    <div>
      <div className="topbar">
        <h1 className="page-title">Mark Attendance</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <input 
            type="date" 
            className="input-field" 
            value={attendanceDate}
            onChange={(e) => setAttendanceDate(e.target.value)}
            style={{ width: 'auto' }}
          />
          <button className="btn" onClick={handleSave}>
            <Save size={18} /> Save Attendance
          </button>
        </div>
      </div>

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
                <td colSpan="3" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>No students found. Add students first.</td>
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
                          type="radio" 
                          name={`status-${student.id}`} 
                          checked={records[student.id] === 'Present'}
                          onChange={() => handleStatusChange(student.id, 'Present')}
                        />
                        <span style={{ color: records[student.id] === 'Present' ? 'var(--success)' : 'inherit' }}>Present</span>
                      </label>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                        <input 
                          type="radio" 
                          name={`status-${student.id}`} 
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
