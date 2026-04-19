import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import Layout from '../components/Layout';
import { DollarSign, Plus, Pencil, Trash2, X, Check } from 'lucide-react';

const emptyForm = { feesId: '', collegeId: '', courseId: '', totalFees: '', scholarshipAvailable: false, scholarshipDetails: '', breakdown: { tuition: 0, hostel: 0, exam: 0, library: 0, lab: 0, other: 0 } };

const ManageFees = () => {
  const { user } = useContext(AuthContext);
  const [fees, setFees] = useState([]);
  const [colleges, setColleges] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const cfg = { headers: { Authorization: `Bearer ${user.token}` } };

  const load = async () => {
    setLoading(true);
    try {
      const [f, col, cor] = await Promise.all([
        axios.get('http://localhost:5000/api/admin/fees', cfg),
        axios.get('http://localhost:5000/api/admin/colleges', cfg),
        axios.get('http://localhost:5000/api/admin/courses', cfg),
      ]);
      setFees(f.data); setColleges(col.data); setCourses(cor.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const openAdd = () => {
    setForm({ ...emptyForm, feesId: `FEE-${Date.now()}`, collegeId: colleges[0]?._id || '' });
    setError(''); setModal('add');
  };
  const openEdit = (f) => {
    setForm({ ...f, collegeId: f.collegeId?._id || f.collegeId, courseId: f.courseId?._id || f.courseId || '' });
    setError(''); setModal('edit');
  };
  const closeModal = () => setModal(null);

  const setBreakdown = (key, val) => setForm(prev => ({ ...prev, breakdown: { ...prev.breakdown, [key]: Number(val) || 0 } }));

  const handleSave = async () => {
    setSaving(true); setError('');
    try {
      const payload = { ...form, totalFees: Number(form.totalFees) };
      if (!payload.courseId) delete payload.courseId;
      if (modal === 'add') await axios.post('http://localhost:5000/api/admin/fees', payload, cfg);
      else await axios.put(`http://localhost:5000/api/admin/fees/${form._id}`, payload, cfg);
      await load(); closeModal();
    } catch (err) { setError(err.response?.data?.message || 'Save failed'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this fees record?')) return;
    try { await axios.delete(`http://localhost:5000/api/admin/fees/${id}`, cfg); await load(); }
    catch { alert('Delete failed'); }
  };

  const breakdownKeys = ['tuition', 'hostel', 'exam', 'library', 'lab', 'other'];

  return (
    <Layout role="admin">
      <div className="p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
              <DollarSign className="text-emerald-500" size={26}/> Manage Fees
            </h1>
            <p className="text-slate-500 text-sm mt-1">{fees.length} fee records</p>
          </div>
          <button onClick={openAdd} className="flex items-center gap-2 px-5 py-2.5 bg-violet-600 text-white rounded-xl font-semibold text-sm hover:bg-violet-700 transition-colors">
            <Plus size={16}/> Add Fees
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">{[...Array(4)].map((_,i)=><div key={i} className="bg-white rounded-2xl h-32 animate-pulse border border-slate-100"/>)}</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {fees.map(fee => (
              <div key={fee._id} className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-bold text-slate-800">{fee.collegeId?.collegeName || '—'}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{fee.courseId?.courseName || 'All Courses'}</p>
                    <p className="font-mono text-xs text-slate-300 mt-0.5">{fee.feesId}</p>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => openEdit(fee)} className="p-2 hover:bg-violet-50 text-violet-500 rounded-lg"><Pencil size={13}/></button>
                    <button onClick={() => handleDelete(fee._id)} className="p-2 hover:bg-red-50 text-red-400 rounded-lg"><Trash2 size={13}/></button>
                  </div>
                </div>
                <p className="text-3xl font-black text-emerald-600">₹{fee.totalFees?.toLocaleString()}</p>
                <p className="text-xs text-slate-400 mb-3">per year</p>
                <div className="grid grid-cols-3 gap-1.5 text-xs">
                  {breakdownKeys.map(k => fee.breakdown?.[k] > 0 ? (
                    <div key={k} className="bg-slate-50 rounded-lg px-2 py-1.5">
                      <p className="text-slate-400 capitalize">{k}</p>
                      <p className="font-semibold text-slate-600">₹{fee.breakdown[k].toLocaleString()}</p>
                    </div>
                  ) : null)}
                </div>
                {fee.scholarshipAvailable && (
                  <div className="mt-3 text-xs text-emerald-600 bg-emerald-50 rounded-lg px-3 py-1.5">🎓 Scholarship Available</div>
                )}
              </div>
            ))}
            {fees.length === 0 && (
              <div className="col-span-3 bg-white rounded-2xl border border-slate-100 p-16 text-center text-slate-400">
                <DollarSign size={48} className="mx-auto mb-3 opacity-30"/>
                <p>No fee records yet. Click Add Fees to begin.</p>
              </div>
            )}
          </div>
        )}

        {modal && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col">
              <div className="flex items-center justify-between p-6 border-b border-slate-100">
                <h2 className="text-lg font-bold text-slate-800">{modal === 'add' ? 'Add Fee Record' : 'Edit Fee Record'}</h2>
                <button onClick={closeModal} className="p-1.5 hover:bg-slate-100 rounded-lg"><X size={18}/></button>
              </div>
              <div className="p-6 space-y-4 overflow-y-auto flex-1">
                <div><label className="label">Fee Record ID</label><input className="input" value={form.feesId} onChange={e=>setForm({...form,feesId:e.target.value})}/></div>
                <div><label className="label">College *</label>
                  <select className="input" value={form.collegeId} onChange={e=>setForm({...form,collegeId:e.target.value})}>
                    {colleges.map(c=><option key={c._id} value={c._id}>{c.collegeName}</option>)}
                  </select>
                </div>
                <div><label className="label">Course (optional)</label>
                  <select className="input" value={form.courseId} onChange={e=>setForm({...form,courseId:e.target.value})}>
                    <option value="">— All Courses —</option>
                    {courses.filter(c=>(c.collegeId?._id||c.collegeId)===form.collegeId).map(c=><option key={c._id} value={c._id}>{c.courseName}</option>)}
                  </select>
                </div>
                <div><label className="label">Total Annual Fees (₹) *</label><input type="number" className="input" value={form.totalFees} onChange={e=>setForm({...form,totalFees:e.target.value})}/></div>
                <div>
                  <p className="label mb-2">Breakdown (₹)</p>
                  <div className="grid grid-cols-3 gap-2">
                    {breakdownKeys.map(k=>(
                      <div key={k}><label className="text-xs text-slate-400 capitalize">{k}</label>
                        <input type="number" className="input" value={form.breakdown[k]||0} onChange={e=>setBreakdown(k,e.target.value)}/>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <input type="checkbox" id="schol" checked={form.scholarshipAvailable} onChange={e=>setForm({...form,scholarshipAvailable:e.target.checked})} className="w-4 h-4 accent-violet-600"/>
                  <label htmlFor="schol" className="text-sm text-slate-600 font-medium">Scholarship Available</label>
                </div>
                {form.scholarshipAvailable && (
                  <div><label className="label">Scholarship Details</label><textarea rows={2} className="input resize-none" value={form.scholarshipDetails} onChange={e=>setForm({...form,scholarshipDetails:e.target.value})}/></div>
                )}
                {error && <p className="text-red-500 text-sm">{error}</p>}
              </div>
              <div className="flex gap-3 p-6 border-t border-slate-100">
                <button onClick={closeModal} className="flex-1 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold text-slate-600">Cancel</button>
                <button onClick={handleSave} disabled={saving} className="flex-1 py-2.5 bg-violet-600 text-white rounded-xl text-sm font-semibold disabled:opacity-60 flex items-center justify-center gap-2">
                  {saving?<><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>Saving...</>:<><Check size={14}/>Save Fees</>}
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

export default ManageFees;
