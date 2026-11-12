import React, { useEffect, useState } from 'react';
import { Users, AlertTriangle, CheckCircle } from 'lucide-react';
import api from '../services/api';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalStudents: 0,
    lowAttendance: 0,
    averageAttendance: null, // null = no records yet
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
      // Only count students who actually have records (percentage !== null)
      const low = data.filter(s => s.percentage !== null && s.percentage < 75).length;

      // Average only over students who have attendance records
      const withRecords = data.filter(s => s.totalDays > 0);
      const avg = withRecords.length > 0
        ? withRecords.reduce((acc, curr) => acc + curr.percentage, 0) / withRecords.length
        : null;

      setStats({
        totalStudents: total,
        lowAttendance: low,
        averageAttendance: avg !== null ? avg.toFixed(1) : null,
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

      {/* Stat cards */}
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
            <div style={{ fontSize: '1.8rem', fontWeight: '600', color: stats.lowAttendance > 0 ? 'var(--danger)' : 'inherit' }}>
              {stats.lowAttendance}
            </div>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '1rem', background: 'rgba(34, 197, 94, 0.2)', borderRadius: '12px', color: 'var(--success)' }}>
            <CheckCircle size={28} />
          </div>
          <div>
            <h3 style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '0.25rem' }}>Avg. Attendance</h3>
            <div style={{ fontSize: '1.8rem', fontWeight: '600' }}>
              {stats.averageAttendance !== null ? `${stats.averageAttendance}%` : '—'}
            </div>
            {stats.averageAttendance === null && (
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.1rem' }}>No records yet</div>
            )}
          </div>
        </div>

      </div>

      {/* Full student attendance summary table */}
      <div className="glass-panel" style={{ padding: '1.5rem' }}>
        <h3 style={{ marginBottom: '1.5rem', fontSize: '1.2rem' }}>All Students — Attendance Summary</h3>
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>Roll No</th>
                <th>Name</th>
                <th>Present / Total</th>
                <th>Attendance %</th>
              </tr>
            </thead>
            <tbody>
              {students.length === 0 ? (
                <tr>
                  <td colSpan="4" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                    No students added yet
                  </td>
                </tr>
              ) : (
                students.map(student => {
                  const hasRecords = student.totalDays > 0;
                  const isLow = hasRecords && student.percentage < 75;
                  return (
                    <tr key={student.id}>
                      <td>{student.rollNo}</td>
                      <td>{student.name}</td>
                      <td style={{ color: 'var(--text-muted)' }}>
                        {/* Show "3 / 10" or "—" if no records */}
                        {hasRecords ? `${student.presentDays} / ${student.totalDays}` : '—'}
                      </td>
                      <td>
                        {hasRecords ? (
                          /* Color-coded pill badge: green ≥75%, red <75% */
                          <span style={{
                            padding: '0.3rem 0.8rem',
                            borderRadius: '20px',
                            fontSize: '0.85rem',
                            fontWeight: '600',
                            background: isLow ? 'rgba(239,68,68,0.15)' : 'rgba(34,197,94,0.15)',
                            color: isLow ? 'var(--danger)' : 'var(--success)',
                            border: `1px solid ${isLow ? 'rgba(239,68,68,0.3)' : 'rgba(34,197,94,0.3)'}`,
                          }}>
                            {student.percentage}%
                          </span>
                        ) : (
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No records</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
