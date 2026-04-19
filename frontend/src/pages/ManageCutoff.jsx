import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import Layout from '../components/Layout';
import { GraduationCap, Pencil, Check, X, BookOpen, Building2 } from 'lucide-react';

const ManageCutoff = () => {
  const { user } = useContext(AuthContext);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editId, setEditId] = useState(null);
  const [editVal, setEditVal] = useState('');
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');

  const cfg = { headers: { Authorization: `Bearer ${user.token}` } };

  const load = async () => {
    setLoading(true);
    try { const r = await axios.get('http://localhost:5000/api/admin/courses', cfg); setCourses(r.data); }
    catch (e) { console.error(e); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const startEdit = (course) => { setEditId(course._id); setEditVal(course.cutoffMarks); };
  const cancelEdit = () => { setEditId(null); setEditVal(''); };

  const saveEdit = async (id) => {
    setSaving(true);
    try {
      await axios.put(`http://localhost:5000/api/admin/cutoff/${id}`, { cutoffMarks: Number(editVal) }, cfg);
      setCourses(prev => prev.map(c => c._id === id ? { ...c, cutoffMarks: Number(editVal) } : c));
      cancelEdit();
    } catch (e) { alert('Update failed: ' + (e.response?.data?.message || e.message)); }
    finally { setSaving(false); }
  };

  const filtered = courses.filter(c =>
    c.courseName?.toLowerCase().includes(search.toLowerCase()) ||
    c.collegeId?.collegeName?.toLowerCase().includes(search.toLowerCase())
  );

  // Group by college
  const grouped = filtered.reduce((acc, c) => {
    const cName = c.collegeId?.collegeName || 'Unknown College';
    if (!acc[cName]) acc[cName] = [];
    acc[cName].push(c);
    return acc;
  }, {});

  return (
    <Layout role="admin">
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <GraduationCap className="text-violet-600" size={26} /> Manage Cutoff Marks
          </h1>
          <p className="text-slate-500 text-sm mt-1">Update cutoff marks for each course. Click the pencil icon to edit inline.</p>
        </div>

        <div className="relative mb-6">
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by course or college..."
            className="w-full max-w-md pl-4 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 bg-white" />
        </div>

        {loading ? (
          <div className="space-y-4">{[...Array(4)].map((_,i)=><div key={i} className="bg-white rounded-2xl h-32 animate-pulse border border-slate-100"/>)}</div>
        ) : (
          <div className="space-y-6">
            {Object.entries(grouped).map(([collegeName, collegeCourses]) => (
              <div key={collegeName} className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex items-center gap-2">
                  <Building2 size={16} className="text-violet-500" />
                  <h3 className="font-bold text-slate-700">{collegeName}</h3>
                  <span className="ml-auto text-xs text-slate-400">{collegeCourses.length} courses</span>
                </div>
                <div className="divide-y divide-slate-50">
                  {collegeCourses.map(course => (
                    <div key={course._id} className="px-6 py-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                      <div className="flex items-center gap-3">
                        <BookOpen size={16} className="text-slate-400" />
                        <div>
                          <p className="font-semibold text-slate-800 text-sm">{course.courseName}</p>
                          <p className="text-xs text-slate-400">Intake: {course.intakeCapacity} seats</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        {editId === course._id ? (
                          <>
                            <input type="number" step="0.5" value={editVal} onChange={e => setEditVal(e.target.value)}
                              className="w-28 border border-violet-300 rounded-xl px-3 py-1.5 text-sm font-bold text-center focus:outline-none focus:ring-2 focus:ring-violet-500" />
                            <button onClick={() => saveEdit(course._id)} disabled={saving}
                              className="p-2 bg-emerald-100 hover:bg-emerald-200 text-emerald-600 rounded-lg transition-colors disabled:opacity-50">
                              {saving ? <div className="w-4 h-4 border-2 border-emerald-300 border-t-emerald-600 rounded-full animate-spin"/> : <Check size={14}/>}
                            </button>
                            <button onClick={cancelEdit} className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-500 rounded-lg transition-colors"><X size={14}/></button>
                          </>
                        ) : (
                          <>
                            <div className="text-center px-4 py-1.5 bg-violet-50 rounded-xl">
                              <p className="text-xs text-slate-400">Cutoff</p>
                              <p className="text-lg font-black text-violet-600">{course.cutoffMarks}</p>
                            </div>
                            <button onClick={() => startEdit(course)} className="p-2 hover:bg-violet-50 text-violet-500 rounded-lg transition-colors"><Pencil size={14}/></button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
            {Object.keys(grouped).length === 0 && (
              <div className="bg-white rounded-2xl border border-slate-100 p-16 text-center text-slate-400">
                <GraduationCap size={48} className="mx-auto mb-3 opacity-30"/>
                <p>No courses found</p>
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default ManageCutoff;
