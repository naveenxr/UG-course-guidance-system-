import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import Layout from '../components/Layout';
import AllotmentModal from '../components/AllotmentModal';
import {
  ClipboardList, CheckCircle, XCircle, Clock, Search,
  Building2, BookOpen, User, Calendar, MessageSquare,
  BadgeCheck
} from 'lucide-react';

const statusCfg = {
  pending:  { color: 'bg-amber-100 text-amber-700 border-amber-200',  dot: 'bg-amber-400' },
  approved: { color: 'bg-emerald-100 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500' },
  rejected: { color: 'bg-red-100 text-red-700 border-red-200',       dot: 'bg-red-500' },
};

const ViewApplications = () => {
  const { user } = useContext(AuthContext);
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [remarksId, setRemarksId] = useState(null);
  const [remarks, setRemarks] = useState('');
  const [saving, setSaving] = useState(false);
  const [allotmentApp, setAllotmentApp] = useState(null);

  const cfg = { headers: { Authorization: `Bearer ${user.token}` } };

  const load = async () => {
    setLoading(true);
    try {
      const params = statusFilter !== 'all' ? `?status=${statusFilter}` : '';
      const r = await axios.get(`http://localhost:5000/api/admin/applications${params}`, cfg);
      setApps(r.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [statusFilter]);

  const handleStatus = async (id, status) => {
    setSaving(true);
    try {
      const payload = { status };
      if (remarksId === id) { payload.remarks = remarks; }
      await axios.put(`http://localhost:5000/api/admin/application/${id}/status`, payload, cfg);
      const updatedApps = apps.map(a => a._id === id ? { ...a, status, remarks: payload.remarks || a.remarks, updatedAt: new Date().toISOString() } : a);
      setApps(updatedApps);
      setRemarksId(null); setRemarks('');

      // If approved, show allotment popup
      if (status === 'approved') {
        const approvedApp = updatedApps.find(a => a._id === id);
        setAllotmentApp(approvedApp);
      }
    } catch { alert('Update failed'); }
    finally { setSaving(false); }
  };

  const filtered = apps.filter(a =>
    (a.studentId?.name || '').toLowerCase().includes(search.toLowerCase()) ||
    (a.collegeId?.collegeName || '').toLowerCase().includes(search.toLowerCase()) ||
    (a.courseId?.courseName || '').toLowerCase().includes(search.toLowerCase())
  );

  const counts = {
    all: apps.length,
    pending: apps.filter(a => a.status === 'pending').length,
    approved: apps.filter(a => a.status === 'approved').length,
    rejected: apps.filter(a => a.status === 'rejected').length,
  };

  return (
    <Layout role="admin">
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <ClipboardList className="text-violet-600" size={26}/> Applications Management
          </h1>
          <p className="text-slate-500 text-sm mt-1">Review, approve or reject student admission applications</p>
        </div>

        {/* Status Filter Tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {[
            { key: 'all', label: 'All' },
            { key: 'pending', label: 'Pending' },
            { key: 'approved', label: 'Approved' },
            { key: 'rejected', label: 'Rejected' },
          ].map(({ key, label }) => (
            <button key={key} onClick={() => setStatusFilter(key)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all border ${statusFilter === key ? 'bg-violet-600 text-white border-transparent shadow-sm' : 'bg-white text-slate-600 border-slate-200 hover:border-violet-300'}`}>
              {label}
              <span className={`px-2 py-0.5 rounded-full text-xs ${statusFilter === key ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'}`}>{counts[key]}</span>
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative mb-6">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by student, college, or course..."
            className="w-full max-w-md pl-9 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 bg-white" />
        </div>

        {loading ? (
          <div className="space-y-3">{[...Array(5)].map((_,i)=><div key={i} className="bg-white rounded-2xl h-24 animate-pulse border border-slate-100"/>)}</div>
        ) : (
          <div className="space-y-3">
            {filtered.map(app => {
              const { color, dot } = statusCfg[app.status] || statusCfg.pending;
              const isEditingRemarks = remarksId === app._id;
              return (
                <div key={app._id} className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all overflow-hidden">
                  <div className="flex items-stretch">
                    <div className={`w-1.5 flex-shrink-0 ${dot}`} />
                    <div className="flex-1 p-5">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-4 flex-1">
                          <div className="w-10 h-10 rounded-full bg-violet-100 flex items-center justify-center text-violet-700 font-bold text-sm flex-shrink-0">
                            {app.studentId?.name?.charAt(0) || 'S'}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-bold text-slate-800">{app.studentId?.name || 'Unknown'}</h3>
                              <span className="text-xs text-slate-400">{app.studentId?.email}</span>
                            </div>
                            <div className="flex flex-wrap gap-3 mt-1.5 text-xs text-slate-500">
                              <span className="flex items-center gap-1"><Building2 size={11}/>{app.collegeId?.collegeName}</span>
                              <span className="flex items-center gap-1"><BookOpen size={11}/>{app.courseId?.courseName}</span>
                              <span className="flex items-center gap-1"><Calendar size={11}/>{new Date(app.createdAt).toLocaleDateString('en-IN')}</span>
                            </div>
                            {app.remarks && (
                              <div className="mt-2 text-xs text-slate-500 bg-slate-50 rounded-lg px-3 py-1.5 italic">
                                "{app.remarks}"
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-col items-end gap-2 flex-shrink-0">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${color}`}>
                            {app.status?.charAt(0).toUpperCase() + app.status?.slice(1)}
                          </span>

                          {app.status === 'pending' && (
                            <div className="flex gap-1.5">
                              <button onClick={() => setRemarksId(isEditingRemarks ? null : app._id)}
                                className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors" title="Add remarks">
                                <MessageSquare size={14}/>
                              </button>
                              <button onClick={() => handleStatus(app._id, 'approved')} disabled={saving}
                                className="flex items-center gap-1 px-3 py-1.5 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 rounded-lg text-xs font-semibold transition-colors disabled:opacity-50">
                                <CheckCircle size={13}/> Approve
                              </button>
                              <button onClick={() => handleStatus(app._id, 'rejected')} disabled={saving}
                                className="flex items-center gap-1 px-3 py-1.5 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg text-xs font-semibold transition-colors disabled:opacity-50">
                                <XCircle size={13}/> Reject
                              </button>
                            </div>
                          )}

                          {app.status === 'approved' && (
                            <button onClick={() => setAllotmentApp(app)}
                              className="flex items-center gap-1 px-3 py-1.5 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 rounded-lg text-xs font-semibold transition-colors">
                              <BadgeCheck size={13}/> View Allotment
                            </button>
                          )}
                        </div>
                      </div>

                      {isEditingRemarks && (
                        <div className="mt-3 pt-3 border-t border-slate-100 flex gap-2">
                          <input value={remarks} onChange={e=>setRemarks(e.target.value)}
                            placeholder="Add remarks for the student..."
                            className="flex-1 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"/>
                          <button onClick={()=>{setRemarksId(null);setRemarks('');}} className="px-3 py-2 text-slate-400 hover:text-slate-600 text-sm">Cancel</button>
                        </div>
                      )}

                      <div className="flex gap-3 mt-3 flex-wrap">
                        {app.studentId?.cutoff && <span className="text-xs bg-violet-50 text-violet-600 px-2 py-1 rounded-lg">Cutoff: <strong>{app.studentId.cutoff}</strong></span>}
                        {app.studentId?.community && <span className="text-xs bg-slate-50 text-slate-600 px-2 py-1 rounded-lg">Community: <strong>{app.studentId.community}</strong></span>}
                        {app.courseId?.cutoffMarks && <span className="text-xs bg-orange-50 text-orange-600 px-2 py-1 rounded-lg">Required Cutoff: <strong>{app.courseId.cutoffMarks}</strong></span>}
                        <span className="text-xs font-mono text-slate-300 ml-auto">{app.applicationId}</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
            {filtered.length === 0 && (
              <div className="bg-white rounded-2xl border border-slate-100 p-16 text-center text-slate-400">
                <ClipboardList size={48} className="mx-auto mb-3 opacity-30"/>
                <p>No applications found</p>
              </div>
            )}
          </div>
        )}
      </div>

      {allotmentApp && (
        <AllotmentModal app={allotmentApp} onClose={() => setAllotmentApp(null)} />
      )}
    </Layout>
  );
};

export default ViewApplications;
