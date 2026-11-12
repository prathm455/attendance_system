import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Search, X } from 'lucide-react';
import api from '../services/api';

const Students = () => {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ id: null, name: '', rollNo: '', email: '' });
  const [formError, setFormError] = useState('');   // error shown inside the modal
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

  useEffect(() => {
    fetchStudents();
  }, []);

  // ── Helpers ──────────────────────────────────────────────────────────────

  // Show a floating notification that auto-hides after 3 seconds
  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 3000);
  };

  // Filter students in the browser — no extra API call needed
  const filteredStudents = students.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.rollNo.toLowerCase().includes(search.toLowerCase())
  );

  // Run before hitting the API — catches mistakes instantly
  const validateForm = () => {
    if (!formData.name.trim())           return 'Name is required';
    if (formData.name.trim().length < 2) return 'Name must be at least 2 characters';
    if (!formData.rollNo.trim())         return 'Roll number is required';
    if (!formData.email.trim())          return 'Email is required';
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim());
    if (!emailOk)                        return 'Please enter a valid email address';
    return null; // null means no error
  };

  // ── API calls ─────────────────────────────────────────────────────────────

  const fetchStudents = async () => {
    try {
      const response = await api.get('/students');
      setStudents(response.data);
    } catch (error) {
      showToast('Failed to load students', 'error');
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');

    // 1. Frontend validation first (fast feedback, no network round-trip)
    const validationError = validateForm();
    if (validationError) { setFormError(validationError); return; }

    try {
      if (formData.id) {
        await api.put(`/students/${formData.id}`, formData);
        showToast(`${formData.name} updated successfully`);
      } else {
        await api.post('/students', formData);
        showToast(`${formData.name} added successfully`);
      }
      fetchStudents();
      setShowModal(false);
      setFormData({ id: null, name: '', rollNo: '', email: '' });
    } catch (error) {
      // 2. If server returns an error (e.g. duplicate roll no), show it inside the modal
      setFormError(error.response?.data?.message || 'Something went wrong. Please try again.');
    }
  };

  const handleDelete = async (student) => {
    if (!window.confirm(`Delete ${student.name}? Their attendance records will also be removed.`)) return;
    try {
      await api.delete(`/students/${student.id}`);
      showToast(`${student.name} deleted`);
      fetchStudents();
    } catch (error) {
      showToast('Failed to delete student', 'error');
    }
  };

  const openEdit = (student) => {
    setFormData({ id: student.id, name: student.name, rollNo: student.rollNo, email: student.email });
    setFormError('');
    setShowModal(true);
  };

  const openAdd = () => {
    setFormData({ id: null, name: '', rollNo: '', email: '' });
    setFormError('');
    setShowModal(true);
  };

  // ── UI ────────────────────────────────────────────────────────────────────

  return (
    <div>
      {/* Toast — floating top-right notification */}
      {toast.show && (
        <div style={{
          position: 'fixed', top: '1.5rem', right: '1.5rem', zIndex: 2000,
          padding: '0.9rem 1.5rem',
          background: toast.type === 'success' ? 'rgba(34,197,94,0.15)' : 'rgba(239,68,68,0.15)',
          border: `1px solid ${toast.type === 'success' ? 'var(--success)' : 'var(--danger)'}`,
          borderRadius: '10px',
          color: toast.type === 'success' ? 'var(--success)' : 'var(--danger)',
          backdropFilter: 'blur(12px)',
          fontWeight: 500,
          boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
          display: 'flex', alignItems: 'center', gap: '0.5rem',
        }}>
          {toast.type === 'success' ? '✓' : '✕'} {toast.message}
        </div>
      )}

      <div className="topbar">
        <h1 className="page-title">Manage Students</h1>
        <button className="btn" onClick={openAdd}>
          <Plus size={18} /> Add Student
        </button>
      </div>

      {/* Search bar + count */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
        <div style={{ position: 'relative', flex: 1, maxWidth: '400px' }}>
          <Search size={16} style={{
            position: 'absolute', left: '0.9rem', top: '50%',
            transform: 'translateY(-50%)', color: 'var(--text-muted)',
          }} />
          <input
            type="text"
            className="input-field"
            placeholder="Search by name or roll number..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ paddingLeft: '2.5rem' }}
          />
        </div>
        {search && (
          <button
            onClick={() => setSearch('')}
            style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem' }}
          >
            <X size={16} /> Clear
          </button>
        )}
        <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem', whiteSpace: 'nowrap' }}>
          {search
            ? `${filteredStudents.length} of ${students.length} students`
            : `${students.length} student${students.length !== 1 ? 's' : ''}`}
        </span>
      </div>

      <div className="glass-panel" style={{ padding: '1.5rem', overflowX: 'auto' }}>
        <table>
          <thead>
            <tr>
              <th>Roll No</th>
              <th>Name</th>
              <th>Email</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredStudents.length === 0 ? (
              <tr>
                <td colSpan="4" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                  {search
                    ? `No students match "${search}"`
                    : 'No students yet. Click "Add Student" to get started.'}
                </td>
              </tr>
            ) : (
              filteredStudents.map(student => (
                <tr key={student.id}>
                  <td>{student.rollNo}</td>
                  <td>{student.name}</td>
                  <td>{student.email}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button onClick={() => openEdit(student)} title="Edit student" style={{ background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', padding: '0.3rem' }}>
                        <Edit2 size={18} />
                      </button>
                      <button onClick={() => handleDelete(student)} title="Delete student" style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', padding: '0.3rem' }}>
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Modal */}
      {showModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(4px)' }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '500px', padding: '2rem' }}>
            <h2 style={{ marginBottom: '1.5rem' }}>{formData.id ? 'Edit Student' : 'Add Student'}</h2>

            {/* Inline error — shown inside the modal so the user doesn't lose context */}
            {formError && (
              <div style={{
                background: 'rgba(239,68,68,0.1)',
                border: '1px solid var(--danger)',
                color: 'var(--danger)',
                borderRadius: '8px',
                padding: '0.75rem 1rem',
                marginBottom: '1rem',
                fontSize: '0.9rem',
              }}>
                {formError}
              </div>
            )}

            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Name</label>
                <input
                  type="text" className="input-field"
                  value={formData.name}
                  placeholder="e.g. Priya Sharma"
                  onChange={e => { setFormData({ ...formData, name: e.target.value }); setFormError(''); }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Roll No</label>
                <input
                  type="text" className="input-field"
                  value={formData.rollNo}
                  placeholder="e.g. CS2024001"
                  onChange={e => { setFormData({ ...formData, rollNo: e.target.value }); setFormError(''); }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Email</label>
                <input
                  type="email" className="input-field"
                  value={formData.email}
                  placeholder="e.g. priya@college.edu"
                  onChange={e => { setFormData({ ...formData, email: e.target.value }); setFormError(''); }}
                />
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                <button type="submit" className="btn" style={{ flex: 1 }}>Save</button>
                <button type="button" className="btn btn-danger" onClick={() => setShowModal(false)} style={{ flex: 1 }}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Students;
