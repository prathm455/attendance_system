import React, { useEffect, useState } from 'react';
import { Users, AlertTriangle, CheckCircle } from 'lucide-react';
import api from '../services/api';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalStudents: 0,
    lowAttendance: 0,
    averageAttendance: 0,
  });
  const [students, setStudents] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const response = await api.get('/students/attendance-percentage');
      const data = response.data;
      
      const total = data.length;
      const low = data.filter(s => s.percentage < 75).length;
      const avg = total > 0 ? data.reduce((acc, curr) => acc + curr.percentage, 0) / total : 0;
      
      setStats({
        totalStudents: total,
        lowAttendance: low,
        averageAttendance: avg.toFixed(1)
      });
      setStudents(data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    }
  };

  return (
    <div>
      <div className="topbar">
        <h1 className="page-title">Dashboard Overview</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <span style={{ color: 'var(--text-muted)' }}>Welcome, Admin</span>
          <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--primary-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>A</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '1rem', background: 'rgba(99, 102, 241, 0.2)', borderRadius: '12px', color: 'var(--primary-color)' }}>
            <Users size={28} />
          </div>
          <div>
            <h3 style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '0.25rem' }}>Total Students</h3>
            <div style={{ fontSize: '1.8rem', fontWeight: '600' }}>{stats.totalStudents}</div>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '1rem', background: 'rgba(239, 68, 68, 0.2)', borderRadius: '12px', color: 'var(--danger)' }}>
            <AlertTriangle size={28} />
          </div>
          <div>
            <h3 style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '0.25rem' }}>Below 75% Attendance</h3>
            <div style={{ fontSize: '1.8rem', fontWeight: '600', color: 'var(--danger)' }}>{stats.lowAttendance}</div>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '1rem', background: 'rgba(34, 197, 94, 0.2)', borderRadius: '12px', color: 'var(--success)' }}>
            <CheckCircle size={28} />
          </div>
          <div>
            <h3 style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '0.25rem' }}>Avg. Attendance</h3>
            <div style={{ fontSize: '1.8rem', fontWeight: '600' }}>{stats.averageAttendance}%</div>
          </div>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: '1.5rem' }}>
        <h3 style={{ marginBottom: '1.5rem', fontSize: '1.2rem' }}>Students Needing Attention (&lt; 75%)</h3>
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>Roll No</th>
                <th>Name</th>
                <th>Attendance %</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {students.filter(s => s.percentage < 75).length === 0 ? (
                <tr>
                  <td colSpan="4" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>No students with low attendance</td>
                </tr>
              ) : (
                students.filter(s => s.percentage < 75).map(student => (
                  <tr key={student.id}>
                    <td>{student.rollNo}</td>
                    <td>{student.name}</td>
                    <td style={{ color: 'var(--danger)', fontWeight: 'bold' }}>{student.percentage}%</td>
                    <td><span style={{ padding: '0.25rem 0.5rem', background: 'rgba(239,68,68,0.2)', color: 'var(--danger)', borderRadius: '4px', fontSize: '0.8rem' }}>Warning Required</span></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
