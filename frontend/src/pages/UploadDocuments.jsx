import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import Layout from '../components/Layout';
import { Upload, FileCheck, AlertCircle, Clock, CheckCircle, XCircle, Info } from 'lucide-react';

const UploadDocuments = () => {
  const { user } = useContext(AuthContext);
  const [status, setStatus] = useState(null);
  const [marksheet, setMarksheet] = useState(null);
  const [communityCert, setCommunityCert] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const cfg = { headers: { Authorization: `Bearer ${user.token}` } };

  useEffect(() => {
    fetchStatus();
  }, []);

  const fetchStatus = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/student/verification-status', { headers: { Authorization: `Bearer ${user.token}` } });
      setStatus(res.data);
    } catch (e) { console.error(e); }
    finally { setFetching(false); }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!marksheet || !communityCert) { setError('Please select both documents'); return; }
    
    setLoading(true); setError(''); setSuccess('');
    const formData = new FormData();
    formData.append('marksheet', marksheet);
    formData.append('community_certificate', communityCert);

    try {
      await axios.post('http://localhost:5000/api/student/upload-documents', formData, cfg);
      setSuccess('Documents uploaded successfully! Waiting for admin verification.');
      fetchStatus();
    } catch (err) {
      setError(err.response?.data?.message || 'Upload failed');
    } finally { setLoading(false); }
  };

  if (fetching) return <Layout role="student"><div className="p-8 text-center text-slate-400">Loading verification status...</div></Layout>;

  const statusMap = {
    pending_verification: { label: 'Pending Verification', color: 'text-amber-600', bg: 'bg-amber-50', icon: Clock, desc: 'Your documents are being reviewed by our admin team. This usually takes 24-48 hours.' },
    verified: { label: 'Verified', color: 'text-emerald-600', bg: 'bg-emerald-50', icon: CheckCircle, desc: 'Congratulations! Your profile is verified. You now have full access to recommendations and college search.' },
    rejected: { label: 'Rejected', color: 'text-rose-600', bg: 'bg-rose-50', icon: XCircle, desc: `Verification failed: ${status?.rejection_reason || 'Information mismatched'}. Please re-upload correct documents.` }
  };

  const currentStatus = statusMap[status?.verification_status] || statusMap.pending_verification;
  const showUpload = !status?.marksheet_url || status?.verification_status === 'rejected';

  return (
    <Layout role="student">
      <div className="p-8 max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-black text-slate-800 flex items-center gap-3">
             <div className="p-2 bg-violet-100 rounded-xl text-violet-600"><FileCheck size={24} /></div>
             Verification Center
          </h1>
          <p className="text-slate-500 text-sm mt-1">Submit your academic and community records for official verification</p>
        </div>

        {/* Status Card */}
        {status?.marksheet_url && (
            <div className={`mb-8 p-6 rounded-[32px] border ${currentStatus.bg} border-current border-opacity-10 transition-all`}>
               <div className="flex items-start gap-4">
                  <div className={`p-3 rounded-2xl bg-white shadow-sm ${currentStatus.color}`}>
                     <currentStatus.icon size={24} />
                  </div>
                  <div className="flex-1">
                     <h2 className={`text-lg font-bold ${currentStatus.color}`}>{currentStatus.label}</h2>
                     <p className="text-sm text-slate-600 mt-1 leading-relaxed">{currentStatus.desc}</p>
                     
                     {status.verification_status === 'verified' && (
                        <div className="mt-4 flex gap-3">
                           <div className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold">Verification Complete</div>
                        </div>
                     )}
                  </div>
               </div>
            </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
           {/* Upload Form */}
           {showUpload && (
              <div className="bg-white rounded-[40px] border border-slate-100 shadow-sm p-8">
                 <h3 className="text-lg font-black text-slate-800 mb-6 flex items-center gap-2">
                    <Upload size={20} className="text-violet-500" /> Upload New Documents
                 </h3>
                 <form onSubmit={handleUpload} className="space-y-6">
                    <div>
                       <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">12th Marksheet (PDF/JPG)</label>
                       <input type="file" onChange={e => setMarksheet(e.target.files[0])}
                        className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-violet-50 file:text-violet-700 hover:file:bg-violet-100" />
                    </div>
                    <div>
                       <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Community Certificate (PDF/JPG)</label>
                       <input type="file" onChange={e => setCommunityCert(e.target.files[0])}
                        className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-violet-50 file:text-violet-700 hover:file:bg-violet-100" />
                    </div>
                    
                    {error && <div className="p-3 bg-rose-50 border border-rose-100 text-rose-600 text-xs rounded-xl flex items-center gap-2 font-medium"><AlertCircle size={14}/> {error}</div>}
                    {success && <div className="p-3 bg-emerald-50 border border-emerald-100 text-emerald-600 text-xs rounded-xl flex items-center gap-2 font-medium"><CheckCircle size={14}/> {success}</div>}

                    <button type="submit" disabled={loading}
                      className="w-full py-4 bg-violet-600 text-white rounded-2xl font-black text-sm hover:bg-violet-700 shadow-xl shadow-violet-100 disabled:opacity-50 transition-all">
                       {loading ? 'Uploading Files...' : 'Submit Records for Review'}
                    </button>
                    <p className="text-[10px] text-slate-400 text-center flex items-center justify-center gap-1">
                       <Info size={10} /> Max file size: 50MB per document
                    </p>
                 </form>
              </div>
           )}

           {/* Guidelines */}
           <div className="space-y-6">
              <div className="bg-slate-50 rounded-[40px] p-8 border border-slate-100">
                 <h3 className="text-sm font-black text-slate-800 mb-4">Verification Guidelines</h3>
                 <ul className="space-y-4 text-xs text-slate-600">
                    <li className="flex gap-3">
                       <div className="w-5 h-5 rounded-full bg-violet-100 text-violet-600 flex items-center justify-center flex-shrink-0 text-[10px] font-bold">1</div>
                       <span>The name on certificates must match your account name exactly.</span>
                    </li>
                    <li className="flex gap-3">
                       <div className="w-5 h-5 rounded-full bg-violet-100 text-violet-600 flex items-center justify-center flex-shrink-0 text-[10px] font-bold">2</div>
                       <span>Ensure all four corners of the certificate are visible in the photo/scan.</span>
                    </li>
                    <li className="flex gap-3">
                       <div className="w-5 h-5 rounded-full bg-violet-100 text-violet-600 flex items-center justify-center flex-shrink-0 text-[10px] font-bold">3</div>
                       <span>Cutoff marks entered in your profile will be cross-verified with the marksheet.</span>
                    </li>
                 </ul>
              </div>

              {/* Uploaded Previews */}
              {status?.marksheet_url && (
                <div className="bg-white rounded-[40px] border border-slate-100 p-8 shadow-sm">
                   <h3 className="text-sm font-black text-slate-800 mb-4">Submitted Documents</h3>
                   <div className="space-y-3">
                      <a href={`http://localhost:5000${status.marksheet_url}`} target="_blank" rel="noreferrer"
                        className="flex items-center justify-between p-3 bg-slate-50 rounded-2xl border border-slate-100 hover:border-violet-200 group transition-all">
                         <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-white shadow-sm flex items-center justify-center text-slate-400 group-hover:text-violet-500"><AlertCircle size={16}/></div>
                            <span className="text-xs font-bold text-slate-700">12th Marksheet</span>
                         </div>
                         <div className="text-[10px] text-violet-600 font-bold uppercase tracking-widest">View Doc</div>
                      </a>
                      <a href={`http://localhost:5000${status.community_certificate_url}`} target="_blank" rel="noreferrer"
                        className="flex items-center justify-between p-3 bg-slate-50 rounded-2xl border border-slate-100 hover:border-violet-200 group transition-all">
                         <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-white shadow-sm flex items-center justify-center text-slate-400 group-hover:text-violet-500"><AlertCircle size={16}/></div>
                            <span className="text-xs font-bold text-slate-700">Community Cert</span>
                         </div>
                         <div className="text-[10px] text-violet-600 font-bold uppercase tracking-widest">View Doc</div>
                      </a>
                   </div>
                </div>
              )}
           </div>
        </div>
      </div>
    </Layout>
  );
};

export default UploadDocuments;
