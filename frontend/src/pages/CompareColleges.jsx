import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import Layout from '../components/Layout';
import { GitCompare, Plus, X, Building2, BookOpen, DollarSign, MapPin, Star, Trash2, Search, Trophy, CheckSquare, Home } from 'lucide-react';

const CompareColleges = () => {
  const { user } = useContext(AuthContext);
  const [allColleges, setAllColleges] = useState([]);
  const [selectedColleges, setSelectedColleges] = useState([]);
  const [search, setSearch] = useState('');
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState('');

  const cfg = { headers: { Authorization: `Bearer ${user.token}` } };

  // Load all colleges for the picker
  useEffect(() => {
    const load = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/student/colleges', cfg);
        setAllColleges(res.data);
      } catch (e) { console.error(e); }
      finally { setFetching(false); }
    };
    load();
  }, []);

  const handleCompare = async () => {
    if (selectedColleges.length < 2) { setError('Please select at least 2 colleges to compare'); return; }
    setLoading(true); setError('');
    try {
      const ids = selectedColleges.map(c => c._id);
      const res = await axios.post('http://localhost:5000/api/student/compare', { collegeIds: ids }, cfg);
      setData(res.data);
    } catch (err) { setError(err.response?.data?.message || 'Compare failed'); }
    finally { setLoading(false); }
  };

  const toggleCollege = (c) => {
    if (selectedColleges.find(s => s._id === c._id)) {
      setSelectedColleges(selectedColleges.filter(s => s._id !== c._id));
    } else {
      if (selectedColleges.length >= 4) { alert('You can compare up to 4 colleges at once'); return; }
      setSelectedColleges([...selectedColleges, c]);
    }
    setData([]); // Clear old comparison to force fresh compare
  };

  const mgmtColor = { Government: 'bg-emerald-100 text-emerald-700', Aided: 'bg-violet-100 text-violet-700', Private: 'bg-slate-100 text-slate-600' };

  const filtered = allColleges.filter(c => 
    c.collegeName.toLowerCase().includes(search.toLowerCase()) || 
    c.district.toLowerCase().includes(search.toLowerCase())
  ).slice(0, 8); // Top 8 matches for the dropdown

  return (
    <Layout role="student">
      <div className="p-8 max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-black text-slate-800 flex items-center gap-3">
            <div className="p-2 bg-violet-100 rounded-xl text-violet-600"><GitCompare size={24} /></div>
            Ultimate Comparison Tool
          </h1>
          <p className="text-slate-500 text-sm mt-1">Search and select up to 4 colleges from our database of {allColleges.length} institutions</p>
        </div>

        {/* Selection Area */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
          {/* Picker */}
          <div className="lg:col-span-1 bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
            <h3 className="text-sm font-black text-slate-800 mb-4 flex items-center gap-2">
              <Search size={16} className="text-violet-500" /> Search Colleges
            </h3>
            <div className="relative mb-4">
               <input value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Type name or district..."
                className="w-full pl-4 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all font-medium" />
            </div>
            
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1 custom-scrollbar">
              {fetching ? [...Array(3)].map((_,i)=><div key={i} className="h-14 bg-slate-50 rounded-xl animate-pulse" />) :
               filtered.map(c => {
                 const isSelected = selectedColleges.find(s => s._id === c._id);
                 return (
                    <button key={c._id} onClick={() => toggleCollege(c)}
                      className={`w-full text-left p-3 rounded-2xl border transition-all flex items-center justify-between group
                        ${isSelected ? 'bg-violet-50 border-violet-200' : 'bg-white border-slate-50 hover:border-violet-200 hover:shadow-sm'}`}>
                      <div className="min-w-0">
                        <p className={`text-xs font-bold leading-tight ${isSelected ? 'text-violet-700' : 'text-slate-700'}`}>{c.collegeName}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">{c.district}</p>
                      </div>
                      {isSelected ? <CheckSquare size={16} className="text-violet-600" /> : <Plus size={16} className="text-slate-300 group-hover:text-violet-400" />}
                    </button>
                 );
               })
              }
              {search && filtered.length === 0 && <p className="text-xs text-slate-400 text-center py-4 italic">No matches for "{search}"</p>}
              {!search && !fetching && <p className="text-[10px] text-slate-300 text-center py-4">Search to find specific colleges</p>}
            </div>
          </div>

          {/* Selected Tray */}
          <div className="lg:col-span-2 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200 p-6">
            <div className="flex items-center justify-between mb-6">
               <h3 className="text-sm font-black text-slate-800">Your Selection ({selectedColleges.length}/4)</h3>
               <button onClick={handleCompare} disabled={loading || selectedColleges.length < 2}
                className="px-6 py-2.5 bg-violet-600 text-white rounded-2xl text-xs font-bold hover:bg-violet-700 disabled:opacity-50 disabled:bg-slate-300 shadow-lg shadow-violet-100 transition-all">
                {loading ? 'Processing...' : 'Generate Side-by-Side View'}
               </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {selectedColleges.length === 0 && (
                <div className="col-span-full py-10 flex flex-col items-center justify-center text-slate-300 italic text-sm">
                  <GitCompare size={40} className="mb-2 opacity-10" />
                  Select colleges from the left to begin comparison
                </div>
              )}
              {selectedColleges.map(c => (
                <div key={c._id} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex items-center justify-between group">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-violet-100 flex items-center justify-center text-violet-600"><Building2 size={18}/></div>
                    <div>
                      <p className="text-xs font-bold text-slate-800 leading-tight">{c.collegeName}</p>
                      <p className="text-[10px] text-slate-400">{c.district}</p>
                    </div>
                  </div>
                  <button onClick={() => toggleCollege(c)} className="p-2 text-slate-300 hover:text-red-500 transition-colors"><Trash2 size={16}/></button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Comparison Result */}
        {data.length > 0 && (
          <div className="bg-white rounded-[40px] border border-slate-100 shadow-2xl overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
             <div className="overflow-x-auto custom-scrollbar">
                <table className="w-full border-collapse">
                   <thead>
                       <tr className="bg-slate-50/50">
                         <th className="p-6 text-left w-64 border-b border-slate-100">
                           <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Specifications</span>
                         </th>
                         {data.map(({ college }) => (
                           <th key={college._id} className="p-6 text-center min-w-[250px] border-b border-slate-100">
                              <div className="flex flex-col items-center">
                                 <div className={`text-[10px] font-black px-3 py-1 rounded-lg uppercase tracking-widest mb-3 ${mgmtColor[college.management]}`}>
                                    {college.management}
                                 </div>
                                 <h4 className="text-sm font-black text-slate-800 leading-tight">{college.collegeName}</h4>
                                 <p className="text-[10px] text-slate-400 mt-1">{college.district}</p>
                              </div>
                           </th>
                         ))}
                       </tr>
                   </thead>
                   <tbody>
                      {[
                        { label: 'Strategic Score', icon: Star, render: ({ college }) => <div className="flex items-center justify-center gap-1 font-black text-violet-600 text-lg">{college.rankScore}</div> },
                        { label: 'Management', icon: CheckSquare, render: ({ college }) => <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${mgmtColor[college.management]}`}>{college.management}</span> },
                        { label: 'NAAC Accreditation', icon: Award, color: 'text-amber-500', render: ({ college }) => <span className="font-bold text-slate-700">{college.naacGrade || 'N/A'}</span> },
                        { label: 'Available Courses', icon: BookOpen, render: ({ courses }) => <span className="font-bold text-slate-600">{courses.length} Streams</span> },
                        { label: 'Annual Tuition', icon: DollarSign, render: ({ fees }) => <span className="font-black text-slate-700">{fees ? `₹${fees.breakdown?.tuition?.toLocaleString()}` : 'N/A'}</span> },
                        { label: 'Residential Fees', icon: Home, color: 'text-blue-500', render: ({ fees }) => <span className="font-bold text-blue-600">{fees ? `₹${fees.breakdown?.hostel?.toLocaleString()}` : 'N/A'}</span> },
                        { label: 'Total Investment', icon: Award, color: 'text-emerald-500', render: ({ fees }) => <span className="font-black text-emerald-600 text-lg">{fees ? `₹${fees.totalFees?.toLocaleString()}` : 'Contact Col.'}</span> },
                        { label: 'Location Hub', icon: MapPin, render: ({ college }) => <span className="text-slate-500 font-medium">{college.location}</span> },
                      ].map((row, rIdx) => (
                        <tr key={row.label} className={rIdx % 2 === 0 ? 'bg-white' : 'bg-slate-50/20'}>
                          <td className="p-6 border-r border-slate-100">
                            <div className="flex items-center gap-3">
                               <div className={`p-2 rounded-lg bg-slate-50 ${row.color || 'text-slate-400'}`}>
                                  <row.icon size={16} />
                               </div>
                               <span className="text-xs font-bold text-slate-500">{row.label}</span>
                            </div>
                          </td>
                          {data.map(item => (
                            <td key={item.college._id} className="p-6 text-center border-r border-slate-100 last:border-r-0">
                               {row.render(item)}
                            </td>
                          ))}
                        </tr>
                      ))}
                   </tbody>
                </table>
             </div>
          </div>
        )}
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; height: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #cbd5e1; }
      `}</style>
    </Layout>
  );
};

const Award = ({ size, className }) => <Trophy size={size} className={className} />;

export default CompareColleges;
