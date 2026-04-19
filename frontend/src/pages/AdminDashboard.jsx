import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import Layout from '../components/Layout';
import { LayoutDashboard, Building2, BookOpen, Users, ClipboardList, TrendingUp, CheckCircle, Clock, XCircle, BarChart3, ShieldAlert } from 'lucide-react';

const StatCard = ({ icon: Icon, label, value, sub, color }) => (
  <div className={`bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex items-center gap-4`}>
    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${color}`}>
      <Icon size={24} className="text-white" />
    </div>
    <div>
      <p className="text-slate-500 text-sm">{label}</p>
      <p className="text-3xl font-black text-slate-800">{value ?? '—'}</p>
      {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
    </div>
  </div>
);

const AdminDashboard = () => {
  const { user } = useContext(AuthContext);
  const [reports, setReports] = useState(null);
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const cfg = { headers: { Authorization: `Bearer ${user.token}` } };
        const [r, a] = await Promise.all([
          axios.get('http://localhost:5000/api/admin/reports', cfg),
          axios.get('http://localhost:5000/api/admin/applications', cfg),
        ]);
        setReports(r.data);
        setApps(a.data.slice(0, 8));
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    fetch();
  }, [user]);

  const handleStatus = async (id, status) => {
    try {
      const cfg = { headers: { Authorization: `Bearer ${user.token}` } };
      await axios.put(`http://localhost:5000/api/admin/application/${id}/status`, { status }, cfg);
      setApps(prev => prev.map(a => a._id === id ? { ...a, status } : a));
    } catch { alert('Update failed'); }
  };

  const statusBadge = (s) => ({
    pending:  'bg-amber-100 text-amber-700',
    approved: 'bg-emerald-100 text-emerald-700',
    rejected: 'bg-red-100 text-red-700',
  }[s] || 'bg-gray-100 text-gray-600');

  return (
    <Layout role="admin">
      <div className="p-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-800">Admin Dashboard</h1>
          <p className="text-slate-500 text-sm mt-1">Overview of the UG Course Guidance platform</p>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[...Array(8)].map((_,i) => <div key={i} className="bg-white rounded-2xl h-24 animate-pulse border border-slate-100"/>)}
          </div>
        ) : reports && (
          <>
            {reports.pendingStudentVerifications > 0 && (
              <div className="mb-8 p-6 bg-amber-50 border-2 border-amber-200 rounded-[32px] flex items-center justify-between gap-6 shadow-xl shadow-amber-100/20">
                <div className="flex items-center gap-5">
                  <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-amber-600 shadow-sm">
                    <ShieldAlert size={28} />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-amber-900">Pending Student Verifications</h3>
                    <p className="text-sm text-amber-700 font-medium">There are {reports.pendingStudentVerifications} students waiting for profile verification.</p>
                  </div>
                </div>
                <a href="/admin/students" className="px-6 py-3 bg-amber-600 text-white rounded-xl font-black text-xs hover:bg-amber-700 transition-all shadow-lg shadow-amber-200 uppercase tracking-widest text-center whitespace-nowrap">
                  Review Profiles
                </a>
              </div>
            )}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <StatCard icon={ClipboardList} label="Total Applications" value={reports.totalApplications} color="bg-indigo-500" />
              <StatCard icon={CheckCircle}   label="Approved"           value={reports.approvedAdmissions} sub="Admissions confirmed" color="bg-emerald-500" />
              <StatCard icon={Clock}         label="Pending"            value={reports.pendingApplications} sub="Awaiting review" color="bg-amber-500" />
              <StatCard icon={XCircle}       label="Rejected"           value={reports.rejectedApplications} color="bg-red-500" />
              <StatCard icon={Users}         label="Total Students"     value={reports.totalStudents} color="bg-violet-500" />
              <StatCard icon={Building2}     label="Colleges"           value={reports.totalColleges} color="bg-pink-500" />
              <StatCard icon={BookOpen}      label="Courses"            value={reports.totalCourses} color="bg-teal-500" />
              <StatCard icon={TrendingUp}    label="Approval Rate"      value={reports.totalApplications ? `${Math.round((reports.approvedAdmissions/reports.totalApplications)*100)}%` : '0%'} color="bg-slate-600" />
            </div>

            {/* Status Breakdown */}
            {reports.statusBreakdown && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                  <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <BarChart3 size={18} className="text-indigo-500"/> Application Status Breakdown
                  </h3>
                  <div className="space-y-4">
                    {reports.statusBreakdown.map(({ name, value, color }) => {
                      const pct = reports.totalApplications ? (value / reports.totalApplications * 100) : 0;
                      return (
                        <div key={name}>
                          <div className="flex justify-between text-sm mb-1">
                            <span className="font-medium text-slate-600">{name}</span>
                            <span className="font-bold text-slate-700">{value} <span className="text-slate-400 font-normal">({pct.toFixed(1)}%)</span></span>
                          </div>
                          <div className="w-full bg-slate-100 rounded-full h-3">
                            <div className="h-3 rounded-full transition-all duration-700" style={{ width: `${pct}%`, backgroundColor: color }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                  <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <Building2 size={18} className="text-violet-500"/> Top Colleges by Applications
                  </h3>
                  <div className="space-y-3">
                    {(reports.appsByCollege || []).slice(0,6).map((item, idx) => (
                      <div key={item._id} className="flex items-center gap-3">
                        <span className="w-6 h-6 rounded-full bg-slate-100 text-xs font-bold text-slate-500 flex items-center justify-center">{idx+1}</span>
                        <span className="flex-1 text-sm text-slate-700 truncate">{item.collegeName}</span>
                        <span className="text-sm font-bold text-violet-600">{item.count}</span>
                      </div>
                    ))}
                    {(!reports.appsByCollege || reports.appsByCollege.length === 0) && (
                      <p className="text-slate-400 text-sm text-center py-4">No data yet</p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {/* Recent Applications */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-bold text-slate-800">Recent Applications</h3>
            <a href="/admin/applications" className="text-sm text-violet-600 hover:underline font-medium">View all →</a>
          </div>
          <div className="divide-y divide-slate-50">
            {apps.map(app => (
              <div key={app._id} className="px-6 py-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                <div>
                  <p className="font-semibold text-slate-800 text-sm">{app.studentId?.name || 'Student'}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{app.courseId?.courseName} · {app.collegeId?.collegeName}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${statusBadge(app.status)}`}>
                    {app.status?.charAt(0).toUpperCase() + app.status?.slice(1)}
                  </span>
                  {app.status === 'pending' && (
                    <div className="flex gap-1.5">
                      <button onClick={() => handleStatus(app._id, 'approved')}
                        className="px-3 py-1 text-xs bg-emerald-50 text-emerald-600 hover:bg-emerald-100 rounded-lg font-medium transition-colors">Approve</button>
                      <button onClick={() => handleStatus(app._id, 'rejected')}
                        className="px-3 py-1 text-xs bg-red-50 text-red-600 hover:bg-red-100 rounded-lg font-medium transition-colors">Reject</button>
                    </div>
                  )}
                </div>
              </div>
            ))}
            {!loading && apps.length === 0 && (
              <div className="px-6 py-10 text-center text-slate-400 text-sm">No applications yet</div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default AdminDashboard;
