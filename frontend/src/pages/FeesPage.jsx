import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import Layout from '../components/Layout';
import { DollarSign, Building2, BookOpen, ChevronDown, ChevronUp, Shield, Info } from 'lucide-react';

const FeesPage = () => {
  const { user } = useContext(AuthContext);
  const [fees, setFees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expanded, setExpanded] = useState(null);

  const [search, setSearch] = useState('');
  const [mgmtFilter, setMgmtFilter] = useState('All');

  useEffect(() => {
    const fetch = async () => {
      try {
        const cfg = { headers: { Authorization: `Bearer ${user.token}` } };
        const res = await axios.get('http://localhost:5000/api/student/fees', cfg);
        setFees(res.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load fees');
      } finally { setLoading(false); }
    };
    fetch();
  }, [user]);

  const filtered = fees.filter(f => {
    const sMatch = !search || 
      f.collegeId?.collegeName?.toLowerCase().includes(search.toLowerCase()) ||
      f.courseId?.courseName?.toLowerCase().includes(search.toLowerCase());
    const mMatch = mgmtFilter === 'All' || f.collegeId?.management === mgmtFilter;
    return sMatch && mMatch;
  });

  const breakdownKeys = ['tuition', 'hostel', 'exam', 'library', 'lab', 'other'];
  const breakdownColors = {
    tuition: 'bg-violet-600', hostel: 'bg-emerald-600', exam: 'bg-amber-500',
    library: 'bg-teal-500', lab: 'bg-pink-500', other: 'bg-slate-400'
  };

  return (
    <Layout role="student">
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <DollarSign className="text-emerald-500" size={26} /> Fee Information Center
          </h1>
          <p className="text-slate-500 text-sm mt-1">Select a college and course to see the full annual fee structure, including hostel and lab charges.</p>
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
           <div className="relative flex-1">
              <input 
                type="text" 
                placeholder="Search college or department..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-5 pr-4 py-3.5 bg-white border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-4 focus:ring-violet-500/10 transition-all font-medium"
              />
           </div>
           <div className="flex bg-white p-1 rounded-2xl border border-slate-200">
              {['All', 'Government', 'Private'].map(m => (
                 <button key={m} onClick={() => setMgmtFilter(m)}
                  className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${mgmtFilter === m ? 'bg-violet-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'}`}>
                    {m}
                 </button>
              ))}
           </div>
        </div>

        {loading && (
          <div className="space-y-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white rounded-[32px] h-28 animate-pulse border border-slate-100" />
            ))}
          </div>
        )}
        {error && <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-5 text-sm">{error}</div>}

        {!loading && !error && (
          <div className="space-y-4">
            {filtered.length === 0 && (
              <div className="bg-white rounded-[40px] border border-slate-100 p-20 text-center text-slate-400">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                   <DollarSign size={32} className="opacity-20" />
                </div>
                <p className="font-medium">No results match your search criteria.</p>
              </div>
            )}
            {filtered.map((fee) => {
              const isOpen = expanded === fee._id;
              const total = fee.totalFees || 0;
              return (
                <div key={fee._id} className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden hover:shadow-xl transition-all group">
                  <button className="w-full text-left p-6 flex flex-col md:flex-row items-center justify-between gap-4"
                    onClick={() => setExpanded(isOpen ? null : fee._id)}>
                    <div className="flex items-center gap-5 w-full md:w-auto">
                      <div className="w-14 h-14 rounded-2xl bg-slate-50 group-hover:bg-emerald-50 flex items-center justify-center transition-colors">
                        <Building2 size={24} className="text-slate-400 group-hover:text-emerald-600" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-black text-slate-800 text-lg truncate">{fee.collegeId?.collegeName || 'College'}</h3>
                        <div className="flex flex-wrap items-center gap-3 mt-1">
                           <span className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                              <BookOpen size={10} /> {fee.courseId?.courseName || 'All Courses'}
                           </span>
                           <span className={`text-[10px] font-black px-2 py-0.5 rounded-lg uppercase tracking-tight ${fee.collegeId?.management === 'Government' ? 'bg-teal-100 text-teal-700' : 'bg-violet-100 text-violet-700'}`}>
                              {fee.collegeId?.management}
                           </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-6 w-full md:w-auto justify-between md:justify-end border-t md:border-t-0 pt-4 md:pt-0">
                      <div className="text-left md:text-right">
                        <p className="text-2xl font-black text-slate-800 tracking-tight">₹{total.toLocaleString()}</p>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Est. Annual Fee</p>
                      </div>
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${isOpen ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-400'}`}>
                         {isOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                      </div>
                    </div>
                  </button>

                  {isOpen && (
                    <div className="border-t border-slate-100 p-8 bg-slate-50/30">
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                         {/* Visual Breakdown */}
                         <div>
                            <h4 className="text-sm font-black text-slate-800 mb-6 flex items-center gap-2">
                               <div className="w-1.5 h-6 bg-violet-600 rounded-full" />
                               Expense Proportion
                            </h4>
                            <div className="space-y-4">
                               {breakdownKeys.map(key => {
                                 const val = fee.breakdown?.[key] || 0;
                                 const pct = total ? (val / total * 100) : 0;
                                 if (val === 0) return null;
                                 return (
                                    <div key={key}>
                                       <div className="flex justify-between items-end mb-1.5">
                                          <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">{key}</span>
                                          <span className="text-xs font-black text-slate-800">₹{val.toLocaleString()}</span>
                                       </div>
                                       <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                                          <div className={`h-full ${breakdownColors[key]}`} style={{ width: `${pct}%` }} />
                                       </div>
                                    </div>
                                 );
                               })}
                            </div>
                         </div>

                         {/* Details & Hostel Info */}
                         <div className="space-y-4">
                            <h4 className="text-sm font-black text-slate-800 mb-4 flex items-center gap-2">
                               <div className="w-1.5 h-6 bg-emerald-500 rounded-full" />
                               Key Highlights
                            </h4>
                            
                            {/* Hostel Special Card */}
                            <div className="bg-emerald-600 rounded-2xl p-5 text-white shadow-lg shadow-emerald-100">
                               <div className="flex items-center justify-between mb-2">
                                  <span className="text-xs font-bold text-emerald-100 uppercase tracking-widest">Accommodation</span>
                                  <Building2 size={16} className="opacity-50" />
                               </div>
                               <div className="flex items-end justify-between">
                                  <div>
                                     <p className="text-sm font-medium text-emerald-100">Annual Hostel Fee</p>
                                     <h5 className="text-2xl font-black">₹{(fee.breakdown?.hostel || 0).toLocaleString()}</h5>
                                  </div>
                                  <div className="text-[10px] font-bold bg-white/20 px-2 py-1 rounded-lg">Incl. Mess & Laundry</div>
                               </div>
                            </div>

                            {fee.scholarshipAvailable && (
                               <div className="bg-white border border-emerald-100 rounded-2xl p-5 flex items-start gap-4">
                                  <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 flex-shrink-0">
                                     <Shield size={20} />
                                  </div>
                                  <div>
                                     <p className="text-xs font-black text-emerald-700 uppercase tracking-widest mb-1">Scholarship Grant</p>
                                     <p className="text-sm text-slate-600 font-medium leading-relaxed">{fee.scholarshipDetails}</p>
                                  </div>
                               </div>
                            )}

                            <div className="p-5 bg-white border border-slate-100 rounded-2xl">
                               <div className="flex items-center gap-2 text-slate-400 mb-2">
                                  <Info size={14} />
                                  <span className="text-[10px] font-bold uppercase tracking-widest">Total Investment</span>
                               </div>
                               <div className="flex items-center justify-between">
                                  <p className="text-sm font-bold text-slate-800 uppercase tracking-tight">Full Year Payment</p>
                                  <p className="text-3xl font-black text-emerald-600 tracking-tighter">₹{total.toLocaleString()}</p>
                               </div>
                            </div>
                         </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default FeesPage;
