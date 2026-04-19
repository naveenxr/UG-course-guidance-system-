import React, { useState, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import Layout from '../components/Layout';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { FileText, CheckCircle, AlertCircle, ArrowLeft, Send } from 'lucide-react';

const ApplyAdmission = () => {
  const { user } = useContext(AuthContext);
  const location = useLocation();
  const navigate = useNavigate();
  const params = new URLSearchParams(location.search);
  const [courseId, setCourseId] = useState(params.get('courseId') || '');
  const [collegeId, setCollegeId] = useState(params.get('collegeId') || '');
  const [status, setStatus] = useState('idle'); // idle | loading | success | error
  const [message, setMessage] = useState('');
  const [appId, setAppId] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!courseId || !collegeId) { setStatus('error'); setMessage('Please fill in both Course ID and College ID'); return; }
    setStatus('loading');
    try {
      const cfg = { headers: { Authorization: `Bearer ${user.token}` } };
      const res = await axios.post('http://localhost:5000/api/student/apply', { courseId, collegeId }, cfg);
      setStatus('success');
      setAppId(res.data.applicationId);
      setMessage('Your application has been submitted successfully!');
    } catch (err) {
      setStatus('error');
      setMessage(err.response?.data?.message || 'Application failed. Please try again.');
    }
  };

  return (
    <Layout role="student">
      <div className="p-8 max-w-2xl mx-auto">
        <Link to="/student/eligible" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-violet-600 mb-6 transition-colors">
          <ArrowLeft size={16} /> Back to Eligible Colleges
        </Link>

        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <FileText className="text-violet-600" size={26} /> Apply for Admission
          </h1>
          <p className="text-slate-500 text-sm mt-1">Submit your admission application to your chosen college and course</p>
        </div>

        {status === 'success' ? (
          <div className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-10 text-center">
            <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle size={40} className="text-emerald-500" />
            </div>
            <h2 className="text-xl font-bold text-slate-800 mb-2">Application Submitted!</h2>
            <p className="text-slate-500 text-sm mb-4">{message}</p>
            <div className="bg-slate-50 rounded-xl p-4 mb-6">
              <p className="text-xs text-slate-400">Application ID</p>
              <p className="text-xl font-black text-violet-600 font-mono">{appId}</p>
            </div>
            <p className="text-xs text-slate-400 mb-6">
              Save this Application ID for tracking. You will be notified when the admission team reviews your application.
            </p>
            <div className="flex gap-3 justify-center">
              <Link to="/student/applications"
                className="px-6 py-2.5 bg-violet-600 text-white rounded-xl font-semibold text-sm hover:bg-violet-700 transition-colors">
                Track Applications →
              </Link>
              <Link to="/student/eligible"
                className="px-6 py-2.5 border border-slate-200 text-slate-600 rounded-xl font-semibold text-sm hover:bg-slate-50 transition-colors">
                Browse More Colleges
              </Link>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8">
            {/* Step indicator */}
            <div className="flex items-center gap-0 mb-8">
              {['Fill Details', 'Confirm', 'Submit'].map((step, i) => (
                <React.Fragment key={step}>
                  <div className={`flex items-center gap-2 text-xs font-semibold ${i === 0 ? 'text-violet-600' : 'text-slate-400'}`}>
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${i === 0 ? 'bg-violet-600 text-white' : 'bg-slate-100 text-slate-400'}`}>{i + 1}</div>
                    {step}
                  </div>
                  {i < 2 && <div className="flex-1 h-px bg-slate-200 mx-3" />}
                </React.Fragment>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Course ID *</label>
                <input value={courseId} onChange={e => setCourseId(e.target.value)} required
                  placeholder="Enter the Course ID (from eligible colleges)"
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500" />
                <p className="text-xs text-slate-400 mt-1">You can find this on the Eligible Colleges or College Details page</p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">College ID *</label>
                <input value={collegeId} onChange={e => setCollegeId(e.target.value)} required
                  placeholder="Enter the College ID"
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500" />
              </div>

              {/* Info box */}
              <div className="bg-violet-50 border border-violet-100 rounded-xl p-4 flex items-start gap-3 text-xs text-violet-700">
                <div className="flex-shrink-0 mt-0.5 w-4 h-4 bg-violet-200 rounded-full flex items-center justify-center font-bold text-violet-600 text-xs">i</div>
                <div>
                  <p className="font-semibold mb-1">Before you apply, please make sure:</p>
                  <ul className="list-disc list-inside space-y-0.5 text-violet-600">
                    <li>Your academic profile (cutoff marks) is updated</li>
                    <li>Your cutoff meets the course cutoff requirement</li>
                    <li>You have not already applied to this course</li>
                  </ul>
                </div>
              </div>

              {status === 'error' && (
                <div className="flex items-center gap-2 bg-red-50 text-red-600 border border-red-100 rounded-xl px-4 py-3 text-sm">
                  <AlertCircle size={16} className="flex-shrink-0" /> {message}
                </div>
              )}

              <button type="submit" disabled={status === 'loading'}
                className="w-full bg-gradient-to-r from-violet-600 to-indigo-600 text-white py-3.5 rounded-xl font-bold text-sm hover:from-violet-700 hover:to-indigo-700 disabled:opacity-60 transition-all flex items-center justify-center gap-2">
                {status === 'loading' ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Submitting Application...
                  </>
                ) : (
                  <><Send size={16} /> Submit Application</>
                )}
              </button>
            </form>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default ApplyAdmission;
