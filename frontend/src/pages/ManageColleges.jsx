import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import Layout from '../components/Layout';
import { Building2, Plus, Pencil, Trash2, X, Check, MapPin, Search, ShieldCheck, ShieldAlert, Clock, CheckCircle, XCircle } from 'lucide-react';

const MGMT = ['Government', 'Private', 'Aided'];
const TYPES = ['Engineering', 'Arts', 'Science', 'Medical', 'Other'];
const empty = { collegeId: '', collegeName: '', location: '', district: '', management: 'Private', type: 'Engineering', rankScore: 0, description: '' };

const approvalCfg = {
  pending:  { label: 'Pending Verification', color: 'bg-amber-100 text-amber-700 border-amber-200', icon: Clock },
  verified: { label: 'Verified',         color: 'bg-emerald-100 text-emerald-700 border-emerald-200', icon: CheckCircle },
  rejected: { label: 'Rejected',         color: 'bg-red-100 text-red-700 border-red-200', icon: XCircle },
};

const ManageColleges = () => {
  const { user } = useContext(AuthContext);
  const [colleges, setColleges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null); // null | 'add' | 'edit' | 'approve' | 'upload'
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  
  // For uploads
  const [files, setFiles] = useState({ affiliation: null, naac: null, nba: null });

  const cfg = { headers: { Authorization: `Bearer ${user.token}` } };

  const load = async () => {
    setLoading(true);
    try { const r = await axios.get('http://localhost:5000/api/admin/colleges', cfg); setColleges(r.data); }
    catch (e) { console.error(e); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const openAdd = () => { setForm(empty); setError(''); setModal('add'); };
  const openEdit = (c) => { setForm(c); setError(''); setModal('edit'); };
  const openApprove = (c) => { setForm(c); setError(''); setRejectionReason(''); setModal('approve'); };
  const openUpload = (c) => { setForm(c); setError(''); setModal('upload'); };
  const closeModal = () => setModal(null);

  const handleSave = async () => {
    setSaving(true); setError('');
    try {
      if (modal === 'add') {
        await axios.post('http://localhost:5000/api/admin/college', form, cfg);
      } else {
        await axios.put(`http://localhost:5000/api/admin/college/${form._id}`, form, cfg);
      }
      await load(); closeModal();
    } catch (err) { setError(err.response?.data?.message || 'Save failed'); }
    finally { setSaving(false); }
  };

  const handleApproval = async (status) => {
    setSaving(true); setError('');
    try {
      const endpoint = `http://localhost:5000/api/admin/college/${form._id}/${status}`;
      const payload = status === 'reject' ? { reason: rejectionReason } : {};
      await axios.put(endpoint, payload, cfg);
      await load(); closeModal();
    } catch (err) { setError(err.response?.data?.message || 'Update failed'); }
    finally { setSaving(false); }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    setSaving(true); setError('');
    const fd = new FormData();
    if (files.affiliation) fd.append('affiliation', files.affiliation);
    if (files.naac) fd.append('naac', files.naac);
    if (files.nba) fd.append('nba', files.nba);

    try {
      await axios.post(`http://localhost:5000/api/admin/college/${form._id}/upload-certificates`, fd, {
        headers: { ...cfg.headers }
      });
      await load(); closeModal();
    } catch (err) { setError('Upload failed'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this college? This cannot be undone.')) return;
    try { await axios.delete(`http://localhost:5000/api/admin/college/${id}`, cfg); await load(); }
    catch { alert('Delete failed'); }
  };

  const filtered = colleges.filter(c =>
    c.collegeName?.toLowerCase().includes(search.toLowerCase()) ||
    c.location?.toLowerCase().includes(search.toLowerCase()) ||
    c.district?.toLowerCase().includes(search.toLowerCase())
  );

  const mgmtBadge = { Government: 'bg-emerald-100 text-emerald-700', Aided: 'bg-indigo-100 text-indigo-700', Private: 'bg-slate-100 text-slate-600' };

  return (
    <Layout role="admin">
      <div className="p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-black text-slate-800 flex items-center gap-3">
              <div className="p-2 bg-violet-100 rounded-xl text-violet-600 font-bold"><Building2 size={24} /></div>
              College Authorization Center
            </h1>
            <p className="text-slate-500 text-sm mt-1">{colleges.length} Institutions awaiting academic verification</p>
          </div>
          <div className="flex gap-2">
            <button onClick={load} className="px-5 py-2.5 bg-white border border-slate-200 text-slate-500 rounded-xl font-bold text-xs hover:bg-slate-50 transition-colors uppercase tracking-widest">
              Sync
            </button>
            <button onClick={openAdd}
              className="flex items-center gap-3 px-6 py-2.5 bg-violet-600 text-white rounded-xl font-black text-xs hover:bg-violet-700 transition-all shadow-lg shadow-violet-100 uppercase tracking-widest">
              <Plus size={16} /> Register College
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="relative mb-6">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Filter by name, district or Anna University code..."
            className="w-full max-w-lg pl-11 pr-4 py-3 border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 bg-white shadow-sm" />
        </div>

        {/* Table */}
        <div className="bg-white rounded-[40px] border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50/50 border-b border-slate-100">
                <tr>
                  {['Institutional Profile', 'Location', 'Specs', 'Safety Check', 'Actions'].map(h => (
                    <th key={h} className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {loading ? [...Array(5)].map((_,i)=>(
                  <tr key={i}><td colSpan={6}><div className="h-16 mx-6 my-3 bg-slate-100 rounded-2xl animate-pulse"/></td></tr>
                )) : filtered.map(c => {
                  const apr = approvalCfg[c.verification_status] || approvalCfg.pending;
                  const Icon = apr.icon;
                  return (
                    <tr key={c._id} className="hover:bg-slate-50/50 transition-colors outline-none group">
                      <td className="px-6 py-5">
                        <div className="font-bold text-slate-800 text-sm">{c.collegeName}</div>
                        <div className="text-[10px] font-black text-violet-500 mt-0.5 tracking-widest">{c.collegeId}</div>
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-1.5 text-slate-600 text-xs font-medium"><MapPin size={12} className="text-slate-300"/> {c.district}</div>
                        <div className="text-[10px] text-slate-400 mt-1 uppercase font-black tracking-tight">{c.location}</div>
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex flex-col gap-1.5">
                           <span className={`w-fit px-2 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-widest ${mgmtBadge[c.management]||'bg-gray-100 text-gray-600'}`}>{c.management}</span>
                           <span className="text-[10px] font-bold text-slate-400">Rank: <span className="text-slate-700">#{c.rankScore}</span></span>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border border-current border-opacity-20 ${apr.color}`}>
                          <Icon size={12}/> {apr.label}
                        </span>
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex gap-2">
                          <button onClick={() => openApprove(c)} className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl hover:bg-emerald-600 hover:text-white transition-all shadow-sm" title="Verify Certificates"><ShieldCheck size={16}/></button>
                          <button onClick={() => openUpload(c)} className="p-2.5 bg-amber-50 text-amber-600 rounded-xl hover:bg-amber-600 hover:text-white transition-all shadow-sm" title="Upload Evidence"><Plus size={16}/></button>
                          <button onClick={() => openEdit(c)} className="p-2.5 bg-violet-50 text-violet-600 rounded-xl hover:bg-violet-600 hover:text-white transition-all shadow-sm" title="Modify Details"><Pencil size={15} /></button>
                          <button onClick={() => handleDelete(c._id)} className="p-2.5 bg-rose-50 text-rose-500 rounded-xl hover:bg-rose-600 hover:text-white transition-all shadow-sm" title="Terminate"><Trash2 size={15} /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal: Add/Edit */}
        {(modal === 'add' || modal === 'edit') && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-6">
            <div className="bg-white rounded-[40px] shadow-2xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in duration-300">
              <div className="flex items-center justify-between p-8 bg-slate-50 border-b border-slate-100">
                <h2 className="text-2xl font-black text-slate-800">{modal === 'add' ? 'Institutional Onboarding' : 'Modify Profiles'}</h2>
                <button onClick={closeModal} className="p-2 hover:bg-white rounded-xl transition-colors"><X size={24}/></button>
              </div>
              <div className="p-10 grid grid-cols-2 gap-6 overflow-y-auto max-h-[70vh]">
                <div className="col-span-1"><label className="label">AU College Code</label><input className="input" value={form.collegeId} onChange={e=>setForm({...form,collegeId:e.target.value})} placeholder="e.g. 2101"/></div>
                <div className="col-span-1"><label className="label">Strategic Rank</label><input type="number" className="input" value={form.rankScore} onChange={e=>setForm({...form,rankScore:+e.target.value})}/></div>
                <div className="col-span-2"><label className="label">Legal Name of Institution</label><input className="input" value={form.collegeName} onChange={e=>setForm({...form,collegeName:e.target.value})} placeholder="PSG College of Technology"/></div>
                <div className="col-span-1"><label className="label">Campus Location</label><input className="input" value={form.location} onChange={e=>setForm({...form,location:e.target.value})} placeholder="Peelamedu"/></div>
                <div className="col-span-1"><label className="label">Regional District</label><input className="input" value={form.district} onChange={e=>setForm({...form,district:e.target.value})} placeholder="Coimbatore"/></div>
                <div className="col-span-1"><label className="label">Governance</label>
                  <select className="input" value={form.management} onChange={e=>setForm({...form,management:e.target.value})}>
                    {MGMT.map(m=><option key={m}>{m}</option>)}
                  </select>
                </div>
                <div className="col-span-1"><label className="label">Status</label>
                  <select className="input" value={form.autonomousStatus} onChange={e=>setForm({...form,autonomousStatus: e.target.value === 'true'})}>
                    <option value="false">Non-Autonomous</option>
                    <option value="true">Autonomous</option>
                  </select>
                </div>
                {error && <div className="col-span-2 p-4 bg-rose-50 text-rose-600 rounded-2xl text-[10px] font-black uppercase border border-rose-100">{error}</div>}
              </div>
              <div className="flex gap-4 p-10 border-t border-slate-100 bg-slate-50">
                <button onClick={closeModal} className="flex-1 py-4 border border-slate-200 rounded-3xl text-sm font-black text-slate-400 hover:bg-white transition-all uppercase tracking-widest">Abort</button>
                <button onClick={handleSave} disabled={saving}
                  className="flex-1 py-4 bg-violet-600 text-white rounded-3xl text-sm font-black hover:bg-violet-700 transition-all shadow-xl shadow-violet-100 disabled:opacity-50 flex items-center justify-center gap-2 uppercase tracking-widest">
                  {saving ? 'Saving...' : 'Secure Profile'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal: Upload Certificates */}
        {modal === 'upload' && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-6">
            <div className="bg-white rounded-[40px] shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-300">
               <div className="p-10">
                  <h2 className="text-xl font-black text-slate-800 mb-2">Evidence Submission</h2>
                  <p className="text-xs text-slate-400 mb-8 uppercase font-bold tracking-widest">Secure Certificate Vault</p>
                  <form onSubmit={handleUpload} className="space-y-6">
                     <div>
                        <label className="label">Affiliation Certificate</label>
                        <input type="file" onChange={e => setFiles({...files, affiliation: e.target.files[0]})} className="input" />
                     </div>
                     <div>
                        <label className="label">NAAC Accreditation</label>
                        <input type="file" onChange={e => setFiles({...files, naac: e.target.files[0]})} className="input" />
                     </div>
                     <div>
                        <label className="label">NBA Registration</label>
                        <input type="file" onChange={e => setFiles({...files, nba: e.target.files[0]})} className="input" />
                     </div>
                     <div className="flex gap-4 pt-4">
                        <button type="button" onClick={closeModal} className="flex-1 py-4 border border-slate-100 rounded-2xl text-xs font-black text-slate-400">Cancel</button>
                        <button type="submit" disabled={saving} className="flex-1 py-4 bg-amber-500 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-amber-100">{saving ? 'Uploading...' : 'Transmit'}</button>
                     </div>
                  </form>
               </div>
            </div>
          </div>
        )}

        {/* Modal: Approve Verification */}
        {modal === 'approve' && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center z-50 p-6">
            <div className="bg-white rounded-[50px] shadow-2xl w-full max-w-4xl h-[90vh] overflow-hidden animate-in fade-in zoom-in duration-500 flex flex-col md:flex-row">
               <div className="flex-1 bg-slate-50 p-10 overflow-y-auto custom-scrollbar">
                  <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-10">Legal Audit Documents</h3>
                  
                  <div className="space-y-8">
                     {['affiliation', 'naac', 'nba'].map(type => (
                       <div key={type}>
                          <div className="flex justify-between items-center mb-2">
                             <label className="text-[10px] font-black text-slate-500 uppercase">{type.replace('_',' ')} Evidence</label>
                             {form[`${type}_certificate_url`] && <a href={`http://localhost:5000${form[`${type}_certificate_url`]}`} target="_blank" rel="noreferrer" className="text-[10px] font-black text-violet-600">Open Full</a>}
                          </div>
                          <div className="aspect-video bg-white rounded-3xl border-2 border-slate-100 overflow-hidden shadow-sm flex items-center justify-center">
                             {form[`${type}_certificate_url`] ? (
                                <iframe src={`http://localhost:5000${form[`${type}_certificate_url`]}`} className="w-full h-full border-none" title={type} />
                             ) : <span className="text-[10px] text-slate-300 font-bold italic">Not Transmitted</span>}
                          </div>
                       </div>
                     ))}
                  </div>
               </div>

               <div className="w-full md:w-96 p-10 flex flex-col justify-between border-l border-slate-100">
                  <div>
                    <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mb-6">
                       <ShieldCheck size={32} />
                    </div>
                    <h2 className="text-3xl font-black text-slate-800 leading-tight mb-2">Authorize<br/>Institution</h2>
                    <p className="text-sm text-slate-500 mb-8 leading-relaxed">
                       Grant verified status to <span className="font-black text-slate-700">{form.collegeName}</span>. This enables their visibility to all potential students.
                    </p>

                    <div className="mb-8">
                       <label className="label">Rejection Log (Compulsory for denial)</label>
                       <textarea value={rejectionReason} onChange={e=>setRejectionReason(e.target.value)}
                         placeholder="List discrepancies detected..."
                         className="w-full bg-slate-50 border-2 border-slate-100 rounded-3xl p-6 text-sm outline-none font-medium resize-none focus:border-violet-300 transition-all" rows={5}/>
                    </div>
                  </div>

                  <div className="space-y-4">
                     <div className="grid grid-cols-2 gap-4">
                        <button onClick={() => handleApproval('reject')} disabled={saving} className="py-5 bg-rose-50 text-rose-600 rounded-[32px] font-black text-[10px] uppercase tracking-widest hover:bg-rose-100 transition-all">Refuse</button>
                        <button onClick={() => handleApproval('approve')} disabled={saving} className="py-5 bg-emerald-600 text-white rounded-[32px] font-black text-[10px] uppercase tracking-widest hover:bg-emerald-700 shadow-xl shadow-emerald-100 transition-all">Authorize</button>
                     </div>
                     <button onClick={closeModal} className="w-full py-3 text-sm text-slate-400 font-bold hover:text-slate-600 transition-colors">Abort Audit</button>
                  </div>
               </div>
            </div>
          </div>
        )}
      </div>

      <style>{`
        .label { display: block; font-size: 0.7rem; font-weight: 800; color: #94a3b8; margin-bottom: 0.4rem; text-transform: uppercase; letter-spacing: 0.05em; padding-left: 0.25rem;}
        .input { width: 100%; border: 1px solid #f1f5f9; background: #f8fafc; border-radius: 1.2rem; padding: 0.75rem 1rem; font-size: 0.875rem; color: #334155; outline: none; transition: all 0.2s; font-weight: 500; }
        .input:focus { background: white; border-color: #7c3aed; box-shadow: 0 5px 15px -5px #7c3aed30; }
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
      `}</style>
    </Layout>
  );
};

export default ManageColleges;
