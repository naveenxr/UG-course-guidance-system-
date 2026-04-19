import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import Layout from '../components/Layout';
import { BookOpen, Plus, Pencil, Trash2, X, Check, Search } from 'lucide-react';

const empty = { courseId: '', courseName: '', collegeId: '', cutoffMarks: '', intakeCapacity: '' };

const ManageCourses = () => {
  const { user } = useContext(AuthContext);
  const [courses, setCourses] = useState([]);
  const [colleges, setColleges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const cfg = { headers: { Authorization: `Bearer ${user.token}` } };

  const load = async () => {
    setLoading(true);
    try {
      const [cr, col] = await Promise.all([
        axios.get('http://localhost:5000/api/admin/courses', cfg),
        axios.get('http://localhost:5000/api/admin/colleges', cfg),
      ]);
      setCourses(cr.data); setColleges(col.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const openAdd = () => { setForm({ ...empty, collegeId: colleges[0]?._id || '' }); setError(''); setModal('add'); };
  const openEdit = (c) => { setForm({ ...c, collegeId: c.collegeId?._id || c.collegeId }); setError(''); setModal('edit'); };
  const closeModal = () => setModal(null);

  const handleSave = async () => {
    setSaving(true); setError('');
    try {
      const payload = { ...form, cutoffMarks: Number(form.cutoffMarks), intakeCapacity: Number(form.intakeCapacity) };
      if (modal === 'add') {
        await axios.post('http://localhost:5000/api/admin/course', payload, cfg);
      } else {
        await axios.put(`http://localhost:5000/api/admin/course/${form._id}`, payload, cfg);
      }
      await load(); closeModal();
    } catch (err) { setError(err.response?.data?.message || 'Save failed'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this course? Seat record will also be removed.')) return;
    try { await axios.delete(`http://localhost:5000/api/admin/course/${id}`, cfg); await load(); }
    catch { alert('Delete failed'); }
  };

  const filtered = courses.filter(c =>
    c.courseName?.toLowerCase().includes(search.toLowerCase()) ||
    c.collegeId?.collegeName?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Layout role="admin">
      <div className="p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
              <BookOpen className="text-violet-600" size={26} /> Manage Courses
            </h1>
            <p className="text-slate-500 text-sm mt-1">{courses.length} courses across all colleges</p>
          </div>
          <button onClick={openAdd}
            className="flex items-center gap-2 px-5 py-2.5 bg-violet-600 text-white rounded-xl font-semibold text-sm hover:bg-violet-700 transition-colors">
            <Plus size={16} /> Add Course
          </button>
        </div>

        <div className="relative mb-6">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search courses or colleges..."
            className="w-full max-w-md pl-9 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 bg-white" />
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  {['Course ID', 'Course Name', 'College', 'Cutoff', 'Intake', 'Actions'].map(h => (
                    <th key={h} className="px-5 py-3.5 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {loading ? [...Array(5)].map((_,i) => (
                  <tr key={i}><td colSpan={6}><div className="h-12 mx-5 my-2 bg-slate-100 rounded-xl animate-pulse"/></td></tr>
                )) : filtered.map(c => (
                  <tr key={c._id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-4 font-mono text-xs text-slate-400">{c.courseId}</td>
                    <td className="px-5 py-4 font-semibold text-slate-800">{c.courseName}</td>
                    <td className="px-5 py-4 text-slate-500">{c.collegeId?.collegeName || '—'}</td>
                    <td className="px-5 py-4"><span className="font-bold text-violet-600">{c.cutoffMarks}</span></td>
                    <td className="px-5 py-4 text-slate-600">{c.intakeCapacity} seats</td>
                    <td className="px-5 py-4">
                      <div className="flex gap-2">
                        <button onClick={() => openEdit(c)} className="p-2 hover:bg-violet-50 text-violet-600 rounded-lg"><Pencil size={14}/></button>
                        <button onClick={() => handleDelete(c._id)} className="p-2 hover:bg-red-50 text-red-500 rounded-lg"><Trash2 size={14}/></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {!loading && filtered.length === 0 && (
                  <tr><td colSpan={6} className="px-5 py-10 text-center text-slate-400">No courses found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {modal && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
              <div className="flex items-center justify-between p-6 border-b border-slate-100">
                <h2 className="text-lg font-bold text-slate-800">{modal === 'add' ? 'Add New Course' : 'Edit Course'}</h2>
                <button onClick={closeModal} className="p-1.5 hover:bg-slate-100 rounded-lg"><X size={18}/></button>
              </div>
              <div className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div><label className="label">Course ID</label><input className="input" value={form.courseId} onChange={e=>setForm({...form,courseId:e.target.value})} placeholder="CSE-001"/></div>
                  <div><label className="label">Course Name</label><input className="input" value={form.courseName} onChange={e=>setForm({...form,courseName:e.target.value})} placeholder="Computer Science"/></div>
                </div>
                <div>
                  <label className="label">College</label>
                  <select className="input" value={form.collegeId} onChange={e=>setForm({...form,collegeId:e.target.value})}>
                    {colleges.map(col => <option key={col._id} value={col._id}>{col.collegeName}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div><label className="label">Cutoff Marks</label><input type="number" step="0.5" className="input" value={form.cutoffMarks} onChange={e=>setForm({...form,cutoffMarks:e.target.value})} placeholder="185.5"/></div>
                  <div><label className="label">Intake Capacity</label><input type="number" className="input" value={form.intakeCapacity} onChange={e=>setForm({...form,intakeCapacity:e.target.value})} placeholder="60"/></div>
                </div>
                {error && <p className="text-red-500 text-sm">{error}</p>}
              </div>
              <div className="flex gap-3 p-6 border-t border-slate-100">
                <button onClick={closeModal} className="flex-1 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-50">Cancel</button>
                <button onClick={handleSave} disabled={saving}
                  className="flex-1 py-2.5 bg-violet-600 text-white rounded-xl text-sm font-semibold hover:bg-violet-700 disabled:opacity-60 flex items-center justify-center gap-2">
                  {saving ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>Saving...</> : <><Check size={14}/>Save Course</>}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
      <style>{`.label{display:block;font-size:.75rem;font-weight:600;color:#64748b;margin-bottom:.25rem}.input{width:100%;border:1px solid #e2e8f0;border-radius:.75rem;padding:.625rem .875rem;font-size:.875rem;outline:none}.input:focus{box-shadow:0 0 0 2px #7c3aed40;border-color:#7c3aed}`}</style>
    </Layout>
  );
};

export default ManageCourses;
