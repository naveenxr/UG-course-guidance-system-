import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import Layout from '../components/Layout';
import { Users, Search, Filter, ShieldCheck, ShieldAlert, CheckCircle, XCircle, Clock, MapPin, GraduationCap, Mail, UserCheck } from 'lucide-react';

const ManageStudents = () => {
  const { user } = useContext(AuthContext);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterCommunity, setFilterCommunity] = useState('All');
  const [modal, setModal] = useState(null); // null | 'verify'
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [remarks, setRemarks] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const cfg = { headers: { Authorization: `Bearer ${user.token}` } };

  const load = async () => {
    setLoading(true);
    try {
      const res = await axios.get('http://localhost:5000/api/admin/students', cfg);
      setStudents(res.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleApprove = async () => {
    setSaving(true);
    try {
      await axios.put(`http://localhost:5000/api/admin/student/${selectedStudent._id}/approve`, {}, cfg);
      setStudents(prev => prev.map(s => s._id === selectedStudent._id ? { ...s, verification_status: 'verified' } : s));
      setModal(null);
    } catch (err) { setError('Approval failed'); }
    finally { setSaving(false); }
  };

  const handleReject = async () => {
    if (!remarks) { setError('Please provide a reason for rejection'); return; }
    setSaving(true);
    try {
      await axios.put(`http://localhost:5000/api/admin/student/${selectedStudent._id}/reject`, { reason: remarks }, cfg);
      setStudents(prev => prev.map(s => s._id === selectedStudent._id ? { ...s, verification_status: 'rejected', rejection_reason: remarks } : s));
      setModal(null);
    } catch (err) { setError('Rejection failed'); }
    finally { setSaving(false); }
  };

  const filtered = students.filter(s => {
    const matchSearch = (s.name || '').toLowerCase().includes(search.toLowerCase()) || 
                        (s.studentId || '').toLowerCase().includes(search.toLowerCase()) ||
                        (s.email || '').toLowerCase().includes(search.toLowerCase());
    const matchComm = filterCommunity === 'All' || s.community === filterCommunity;
    return matchSearch && matchComm;
  });

  const statusBadge = (s) => {
    if (s === 'verified') return 'bg-emerald-50 text-emerald-600 border-emerald-100';
    if (s === 'rejected') return 'bg-rose-50 text-rose-600 border-rose-100';
    return 'bg-amber-50 text-amber-600 border-amber-100';
  };

  const statusIcon = (s) => {
    if (s === 'verified') return <ShieldCheck size={12}/>;
    if (s === 'rejected') return <XCircle size={12}/>;
    return <Clock size={12}/>;
  };

  return (
    <Layout role="admin">
      <div className="p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-black text-slate-800 flex items-center gap-3">
              <div className="p-2 bg-violet-100 rounded-xl text-violet-600 font-bold"><Users size={22} /></div>
              Student Verification Panel
            </h1>
            <p className="text-slate-500 text-sm mt-1">Authenticating academic and community records for {students.length} students</p>
          </div>
          <button onClick={load} className="px-5 py-2.5 bg-white border border-slate-200 text-slate-600 rounded-xl font-bold text-xs hover:bg-slate-50 transition-colors uppercase tracking-widest">
            Refresh Data
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-col lg:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search name, ID or email..."
              className="w-full pl-11 pr-4 py-3 border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 bg-white" />
          </div>
          <div className="flex gap-2 bg-white p-1 rounded-2xl border border-slate-200 overflow-x-auto">
            {['All', 'OC', 'BC', 'MBC', 'SC', 'ST'].map(c => (
              <button key={c} onClick={() => setFilterCommunity(c)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${filterCommunity === c ? 'bg-violet-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}>
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => <div key={i} className="bg-white rounded-[40px] h-72 animate-pulse border border-slate-100" />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filtered.map(student => (
              <div key={student._id} className="bg-white rounded-[40px] border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-500 group overflow-hidden">
                <div className="p-7">
                  <div className="flex items-start justify-between mb-5">
                    <div className="w-12 h-12 rounded-2xl bg-violet-50 flex items-center justify-center text-violet-600 font-black text-lg">
                      {student.name?.charAt(0) || 'S'}
                    </div>
                    <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-1 border ${statusBadge(student.verification_status)}`}>
                      {statusIcon(student.verification_status)} {student.verification_status.replace('_', ' ')}
                    </div>
                  </div>

                  <h3 className="font-bold text-slate-800 text-lg group-hover:text-violet-600 transition-colors leading-tight">{student.name}</h3>
                  <div className="flex items-center gap-1.5 text-xs text-slate-400 font-mono mt-1 mb-5">
                    <GraduationCap size={14} className="text-slate-300"/> {student.studentId}
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-6">
                    <div className="bg-slate-50/50 rounded-2xl p-4 border border-slate-100/50 group-hover:bg-white transition-colors">
                      <p className="text-[10px] text-slate-400 font-black uppercase mb-1">Marks</p>
                      <p className="text-base font-black text-slate-700">{student.marks || 0} / <span className="text-violet-600">{student.cutoff || 0}</span></p>
                    </div>
                    <div className="bg-slate-50/50 rounded-2xl p-4 border border-slate-100/50 group-hover:bg-white transition-colors">
                      <p className="text-[10px] text-slate-400 font-black uppercase mb-1">Community</p>
                      <p className="text-base font-black text-slate-600">{student.community || 'N/A'}</p>
                    </div>
                  </div>

                  {!student.marksheet_url && (
                    <div className="mb-6 p-4 bg-rose-50 rounded-2xl border border-rose-100 text-[10px] font-bold text-rose-500 flex items-center gap-2">
                       <AlertCircle size={14}/> No documents uploaded yet
                    </div>
                  )}

                  <div className="flex gap-2">
                    <button onClick={() => { setSelectedStudent(student); setModal('verify'); setRemarks(student.rejection_reason || ''); setError(''); }}
                      className="flex-1 py-4 bg-slate-900 text-white rounded-2xl text-xs font-black hover:bg-violet-600 transition-all flex items-center justify-center gap-2 shadow-xl shadow-slate-100 hover:shadow-violet-200 uppercase tracking-widest">
                      <UserCheck size={16}/> {student.verification_status === 'verified' ? 'Revise Access' : 'Verify Docs'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
            {filtered.length === 0 && (
              <div className="col-span-full py-32 text-center text-slate-300">
                <Users size={80} className="mx-auto mb-4 opacity-5" />
                <p className="text-xl font-bold italic">Clear of any matches...</p>
              </div>
            )}
          </div>
        )}

        {/* Modal: Verify Student */}
        {modal === 'verify' && (
          <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md flex items-center justify-center z-50 p-6">
            <div className="bg-white rounded-[50px] shadow-2xl w-full max-w-4xl overflow-hidden animate-in fade-in zoom-in duration-500 flex flex-col md:flex-row h-[90vh]">
              {/* Document Viewing Section */}
              <div className="flex-1 bg-slate-50 p-8 overflow-y-auto">
                 <h3 className="text-sm font-black text-slate-800 mb-6 uppercase tracking-widest">Document Evidence</h3>
                 
                 <div className="space-y-8">
                    <div>
                       <div className="flex justify-between items-center mb-2">
                          <label className="text-[10px] font-black text-slate-400 uppercase">12th Marksheet</label>
                          {selectedStudent.marksheet_url && <a href={`http://localhost:5000${selectedStudent.marksheet_url}`} target="_blank" rel="noreferrer" className="text-[10px] text-violet-600 font-bold hover:underline">Full Screen</a>}
                       </div>
                       {selectedStudent.marksheet_url ? (
                          <div className="aspect-[4/3] bg-white rounded-3xl border-2 border-slate-100 overflow-hidden shadow-inner">
                             <iframe src={`http://localhost:5000${selectedStudent.marksheet_url}`} className="w-full h-full border-none" title="Marksheet" />
                          </div>
                       ) : <div className="aspect-[4/3] bg-slate-100 rounded-3xl flex items-center justify-center text-slate-400 text-xs italic">Missing</div>}
                    </div>

                    <div>
                       <div className="flex justify-between items-center mb-2">
                          <label className="text-[10px] font-black text-slate-400 uppercase">Community Certificate</label>
                          {selectedStudent.community_certificate_url && <a href={`http://localhost:5000${selectedStudent.community_certificate_url}`} target="_blank" rel="noreferrer" className="text-[10px] text-violet-600 font-bold hover:underline">Full Screen</a>}
                       </div>
                       {selectedStudent.community_certificate_url ? (
                          <div className="aspect-[4/3] bg-white rounded-3xl border-2 border-slate-100 overflow-hidden shadow-inner">
                             <iframe src={`http://localhost:5000${selectedStudent.community_certificate_url}`} className="w-full h-full border-none" title="Community Cert" />
                          </div>
                       ) : <div className="aspect-[4/3] bg-slate-100 rounded-3xl flex items-center justify-center text-slate-400 text-xs italic">Missing</div>}
                    </div>
                 </div>
              </div>

              {/* Action Section */}
              <div className="w-full md:w-96 p-10 flex flex-col">
                <div className="flex-1">
                  <div className="w-16 h-16 bg-violet-100 rounded-2xl flex items-center justify-center text-violet-600 mb-6">
                    <ShieldCheck size={32} />
                  </div>
                  <h2 className="text-3xl font-black text-slate-800 leading-tight mb-2">Verify<br/>Academic Profile</h2>
                  <p className="text-sm text-slate-500 mb-8 leading-relaxed">
                    Verify marks ({selectedStudent.cutoff}) and community ({selectedStudent.community}) match the evidence.
                  </p>

                  <div className="mb-10">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 block">Rejection Reason (Required if Refusing)</label>
                    <textarea value={remarks} onChange={e=>setRemarks(e.target.value)}
                      placeholder="e.g. Marksheet blurry, Name mismatch..."
                      className="w-full bg-slate-50 border-2 border-slate-100 rounded-[32px] p-6 text-sm outline-none focus:border-violet-300 transition-all resize-none font-medium" rows={4}/>
                    {error && <p className="text-rose-500 text-[10px] font-bold mt-2 pl-2">Error: {error}</p>}
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <button onClick={handleReject} disabled={saving || !selectedStudent.marksheet_url}
                      className="py-5 bg-rose-50 text-rose-600 rounded-[32px] font-black text-xs uppercase tracking-widest hover:bg-rose-100 disabled:opacity-30 transition-all">
                      Reject
                    </button>
                    <button onClick={handleApprove} disabled={saving || !selectedStudent.marksheet_url}
                      className="py-5 bg-emerald-600 text-white rounded-[32px] font-black text-xs uppercase tracking-widest hover:bg-emerald-700 shadow-xl shadow-emerald-100 disabled:opacity-30 transition-all">
                      Approve
                    </button>
                  </div>
                  <button onClick={() => setModal(null)} className="w-full py-3 text-sm text-slate-400 font-bold hover:text-slate-600 transition-colors">Dismiss Verification</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

const AlertCircle = ({ size, className }) => <AlertCircleIcon size={size} className={className} />;
import { AlertCircle as AlertCircleIcon } from 'lucide-react';

export default ManageStudents;
