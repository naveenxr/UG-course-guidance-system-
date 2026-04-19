import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import Layout from '../components/Layout';
import { BarChart3, TrendingUp, Users, Building2, BookOpen, CheckCircle, Clock, XCircle, DollarSign, PieChart } from 'lucide-react';

const StatBox = ({ label, value, color, icon: Icon }) => (
  <div className={`${color} rounded-2xl p-5 text-white shadow-lg`}>
    <div className="flex items-start justify-between">
      <div>
        <p className="text-white/70 text-sm font-medium">{label}</p>
        <p className="text-4xl font-black mt-1">{value ?? '—'}</p>
      </div>
      <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
        <Icon size={22} className="text-white"/>
      </div>
    </div>
  </div>
);

const ReportsDashboard = () => {
  const { user } = useContext(AuthContext);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const cfg = { headers: { Authorization: `Bearer ${user.token}` } };
        const r = await axios.get('http://localhost:5000/api/admin/reports', cfg);
        setData(r.data);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    fetch();
  }, [user]);

  const approvalRate = data?.totalApplications ? Math.round((data.approvedAdmissions / data.totalApplications) * 100) : 0;

  return (
    <Layout role="admin">
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-black text-slate-800 flex items-center gap-3">
            <div className="p-2 bg-indigo-100 rounded-xl text-indigo-600"><BarChart3 size={24}/></div>
            Administrative Reports
          </h1>
          <p className="text-slate-500 text-sm mt-1">Institutional analytics and student enrollment benchmarks</p>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[...Array(8)].map((_,i)=><div key={i} className="rounded-3xl h-32 animate-pulse bg-slate-200"/>)}
          </div>
        ) : data && (
          <>
            {/* Primary Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <StatBox label="Total Students"    value={data.totalStudents}       color="bg-gradient-to-br from-violet-600 to-indigo-700"  icon={Users}/>
              <StatBox label="Total Colleges"    value={data.totalColleges}       color="bg-gradient-to-br from-indigo-600 to-blue-700"  icon={Building2}/>
              <StatBox label="Total Courses"     value={data.totalCourses}        color="bg-gradient-to-br from-teal-600 to-emerald-700"      icon={BookOpen}/>
              <StatBox label="Application Rate"     value={`${approvalRate}%`}       color="bg-gradient-to-br from-pink-600 to-rose-700"      icon={TrendingUp}/>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
               {/* 1. Status Distribution */}
               <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
                 <h3 className="text-sm font-black text-slate-800 mb-6 flex items-center gap-2">
                   <Clock size={16} className="text-violet-500"/> Application Status
                 </h3>
                 <div className="space-y-5">
                   {(data.statusBreakdown || []).map(({ name, value, color }) => {
                     const pct = data.totalApplications ? (value / data.totalApplications * 100) : 0;
                     return (
                       <div key={name}>
                         <div className="flex items-center justify-between mb-1.5">
                           <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{name}</span>
                           <span className="text-xs font-black text-slate-800">{value} ({pct.toFixed(0)}%)</span>
                         </div>
                         <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                           <div className="h-full rounded-full transition-all duration-1000" style={{ width: `${pct}%`, backgroundColor: color }}/>
                         </div>
                       </div>
                     );
                   })}
                 </div>
               </div>

               {/* 2. Management Breakdown */}
               <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
                 <h3 className="text-sm font-black text-slate-800 mb-6 flex items-center gap-2">
                   <PieChart size={16} className="text-emerald-500"/> Institutional Mix
                 </h3>
                 <div className="space-y-4">
                    {(data.managementBreakdown || []).map(m => (
                       <div key={m.name} className="flex items-center justify-between p-3.5 bg-slate-50 rounded-2xl border border-slate-100 hover:border-emerald-200 transition-all">
                          <span className="text-xs font-bold text-slate-600 capitalize">{m.name}</span>
                          <span className="text-sm font-black text-slate-800 bg-white px-3 py-1 rounded-lg border border-slate-100 shadow-sm">{m.value} Units</span>
                       </div>
                    ))}
                 </div>
               </div>

               {/* 3. Average Fees Comparison */}
               <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
                 <h3 className="text-sm font-black text-slate-800 mb-6 flex items-center gap-2">
                   <DollarSign size={16} className="text-amber-500"/> Fee Benchmarks (Avg)
                 </h3>
                 <div className="space-y-4">
                    {(data.avgFeeByManagement || []).map(m => (
                       <div key={m.name} className="group flex flex-col p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100/50 hover:bg-white hover:border-indigo-300 transition-all">
                          <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1">{m.name} Sector</span>
                          <span className="text-2xl font-black text-indigo-900 tracking-tighter">₹{m.value.toLocaleString()}</span>
                          <div className="mt-2 w-full bg-indigo-100 rounded-full h-1.5 overflow-hidden">
                             <div className="h-full bg-indigo-600 rounded-full opacity-40" style={{ width: `${(m.value / 100000) * 100}%` }} />
                          </div>
                       </div>
                    ))}
                 </div>
               </div>
            </div>

            {/* Bottom Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
               {/* Top Applications */}
               <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
                 <h3 className="text-sm font-black text-slate-800 mb-6 flex items-center gap-2">
                   <TrendingUp size={16} className="text-rose-500"/> Trending Colleges
                 </h3>
                 <div className="space-y-3">
                   {data.appsByCollege?.slice(0, 5).map((item, idx) => (
                     <div key={item.collegeName} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                       <div className="flex items-center gap-3">
                         <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center text-[10px] font-black shadow-sm text-slate-400">{idx+1}</div>
                         <p className="text-xs font-bold text-slate-700">{item.collegeName}</p>
                       </div>
                       <span className="text-xs font-black text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-lg">{item.count} Apps</span>
                     </div>
                   ))}
                 </div>
               </div>

               <div className="bg-slate-900 rounded-[40px] p-8 text-white relative overflow-hidden shadow-2xl">
                  <div className="relative z-10">
                     <h3 className="text-xl font-black mb-1">Platform Vitality</h3>
                     <p className="text-slate-400 text-xs mb-8">Core operations and student engagement metrics</p>
                     
                     <div className="grid grid-cols-2 gap-6">
                        <div>
                           <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Success Velocity</p>
                           <p className="text-3xl font-black text-white">{data.totalStudents ? (data.totalApplications / data.totalStudents).toFixed(1) : 0}</p>
                           <p className="text-[10px] text-slate-400 mt-1">Apps per student</p>
                        </div>
                        <div>
                           <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Course Density</p>
                           <p className="text-3xl font-black text-white">{data.totalColleges ? (data.totalCourses / data.totalColleges).toFixed(1) : 0}</p>
                           <p className="text-[10px] text-slate-400 mt-1">Programs per college</p>
                        </div>
                     </div>
                  </div>
                  <div className="absolute -right-20 -bottom-20 w-64 h-64 bg-indigo-600 rounded-full blur-[100px] opacity-20" />
                  <div className="absolute -left-20 top-20 w-40 h-40 bg-pink-600 rounded-full blur-[80px] opacity-10" />
               </div>
            </div>
          </>
        )}
      </div>
    </Layout>
  );
};

export default ReportsDashboard;
