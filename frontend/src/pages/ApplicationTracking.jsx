import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import Layout from '../components/Layout';
import AllotmentModal from '../components/AllotmentModal';
import { ClipboardList, Clock, CheckCircle, XCircle, Building2, BookOpen, Calendar, Hash, BadgeCheck, Eye } from 'lucide-react';

const statusConfig = {
  pending:  { icon: Clock,         color: 'bg-amber-100 text-amber-700',  dot: 'bg-amber-400',  label: 'Pending'  },
  approved: { icon: CheckCircle,   color: 'bg-emerald-100 text-emerald-700', dot: 'bg-emerald-500', label: 'Approved' },
  rejected: { icon: XCircle,       color: 'bg-red-100 text-red-700',      dot: 'bg-red-500',   label: 'Rejected' },
};

const ApplicationTracking = () => {
  const { user } = useContext(AuthContext);
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [allotmentApp, setAllotmentApp] = useState(null);

  useEffect(() => {
    const fetch = async () => {
      try {
        const cfg = { headers: { Authorization: `Bearer ${user.token}` } };
        const res = await axios.get('http://localhost:5000/api/student/applications', cfg);
        setApps(res.data);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    fetch();
  }, [user]);

  const filtered = filter === 'all' ? apps : apps.filter(a => a.status === filter);
  const counts = { all: apps.length, pending: apps.filter(a=>a.status==='pending').length, approved: apps.filter(a=>a.status==='approved').length, rejected: apps.filter(a=>a.status==='rejected').length };

  return (
    <Layout role="student">
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <ClipboardList className="text-indigo-600" size={26}/> Application Tracking
          </h1>
          <p className="text-slate-500 text-sm mt-1">Track the status of all your admission applications</p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[
            { key: 'all',      label: 'Total',    color: 'bg-slate-700' },
            { key: 'pending',  label: 'Pending',  color: 'bg-amber-500' },
            { key: 'approved', label: 'Approved', color: 'bg-emerald-500' },
            { key: 'rejected', label: 'Rejected', color: 'bg-red-500' },
          ].map(({ key, label, color }) => (
            <button key={key} onClick={() => setFilter(key)}
              className={`rounded-2xl p-4 text-left transition-all shadow-sm border hover:shadow-md
                ${filter === key ? `${color} text-white border-transparent` : 'bg-white border-slate-100 text-slate-700 hover:border-slate-200'}`}>
              <p className={`text-3xl font-black ${filter === key ? 'text-white' : 'text-slate-800'}`}>{counts[key]}</p>
              <p className={`text-sm font-medium mt-1 ${filter === key ? 'text-white/80' : 'text-slate-500'}`}>{label}</p>
            </button>
          ))}
        </div>

        {loading && (
          <div className="space-y-3">
            {[...Array(3)].map((_,i)=><div key={i} className="bg-white rounded-2xl h-28 animate-pulse border border-slate-100"/>)}
          </div>
        )}

        {!loading && (
          <div className="space-y-4">
            {filtered.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-100 p-16 text-center text-slate-400">
                <ClipboardList size={48} className="mx-auto mb-3 opacity-30"/>
                <p className="font-medium">No {filter !== 'all' ? filter : ''} applications found</p>
                <p className="text-xs mt-1">Start your journey by applying to an eligible college</p>
              </div>
            ) : filtered.map(app => {
              const { icon: StatusIcon, color, dot, label } = statusConfig[app.status] || statusConfig.pending;
              return (
                <div key={app._id} className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden">
                  <div className="flex items-stretch">
                    {/* Status bar */}
                    <div className={`w-1.5 ${dot}`} />

                    <div className="flex-1 p-5">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <Building2 size={15} className="text-slate-400"/>
                            <h3 className="font-bold text-slate-800">{app.collegeId?.collegeName || 'College'}</h3>
                          </div>
                          <div className="flex items-center gap-1.5 text-xs text-slate-500">
                            <BookOpen size={12}/> {app.courseId?.courseName || 'Course'}
                          </div>
                        </div>

                        <div className="flex flex-col items-end gap-2">
                          <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${color}`}>
                            <StatusIcon size={12}/> {label}
                          </span>

                          {/* View Allotment Order button for approved applications */}
                          {app.status === 'approved' && (
                            <button
                              onClick={() => setAllotmentApp({ ...app, studentId: { ...app.studentId, name: user.name, email: user.email } })}
                              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 rounded-lg text-xs font-bold transition-all hover:shadow-sm"
                            >
                              <BadgeCheck size={13}/> View Allotment Order
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Details row */}
                      <div className="flex items-center gap-4 mt-3 flex-wrap">
                        <div className="flex items-center gap-1.5 text-xs bg-slate-50 rounded-lg px-3 py-1.5">
                          <Hash size={11} className="text-slate-400"/>
                          <span className="font-mono font-semibold text-slate-600">{app.applicationId}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-slate-400">
                          <Calendar size={11}/>
                          {new Date(app.createdAt).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })}
                        </div>
                        {app.courseId?.cutoffMarks && (
                          <div className="text-xs text-slate-400">
                            Cutoff: <span className="font-semibold text-violet-600">{app.courseId.cutoffMarks}</span>
                          </div>
                        )}
                        {app.collegeId?.location && (
                          <div className="text-xs text-slate-400">{app.collegeId.location}</div>
                        )}
                      </div>

                      {/* Remarks */}
                      {app.remarks && (
                        <div className={`mt-3 px-3 py-2 rounded-xl text-xs ${app.status === 'rejected' ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-emerald-50 text-emerald-600 border border-emerald-100'}`}>
                          <strong>Remarks:</strong> {app.remarks}
                        </div>
                      )}

                      {/* Approved banner */}
                      {app.status === 'approved' && (
                        <div className="mt-3 bg-emerald-50 border border-emerald-100 rounded-xl px-4 py-3 flex items-center gap-3">
                          <div className="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center flex-shrink-0">
                            <CheckCircle size={16} className="text-white"/>
                          </div>
                          <div>
                            <p className="text-sm font-bold text-emerald-800">🎉 Admission Approved!</p>
                            <p className="text-xs text-emerald-600 mt-0.5">Click "View Allotment Order" above to see your joining details, dates, and required documents.</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Allotment Modal */}
      {allotmentApp && (
        <AllotmentModal app={allotmentApp} onClose={() => setAllotmentApp(null)} />
      )}
    </Layout>
  );
};

export default ApplicationTracking;
