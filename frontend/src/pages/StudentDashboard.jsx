import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import Layout from '../components/Layout';
import { GraduationCap, Star, Building2, ClipboardList, ChevronRight, CheckCircle, BookOpen, MapPin, Settings, ShieldAlert, X } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

const StatCard = ({ icon: Icon, label, value, color, to }) => (
  <Link to={to || '#'} className="group bg-white rounded-2xl p-5 shadow-sm border border-slate-100 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex items-center gap-4">
    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color} flex-shrink-0`}>
      <Icon size={22} className="text-white" />
    </div>
    <div className="min-w-0">
      <p className="text-slate-500 text-sm truncate">{label}</p>
      <p className="text-2xl font-bold text-slate-800">{value ?? '—'}</p>
    </div>
    <ChevronRight size={16} className="ml-auto text-slate-300 group-hover:text-slate-500 transition-colors flex-shrink-0" />
  </Link>
);

const DISTRICTS = [
  'Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli', 'Salem', 'Tirunelveli',
  'Erode', 'Vellore', 'Kanchipuram', 'Tiruvallur', 'Namakkal', 'Dindigul', 'Thanjavur',
  'Karur', 'Virudhunagar', 'Tiruppur', 'Dharmapuri', 'Krishnagiri', 'Villupuram',
  'Cuddalore', 'Nagapattinam', 'Kanyakumari', 'Ramanathapuram', 'Sivaganga', 'Puducherry'
];

const StudentDashboard = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [verification, setVerification] = useState(null);
  const [form, setForm] = useState({
    marks: '', cutoff: '', community: 'OC',
    preferredLocation: '', preferredManagement: '',
    preferredCourses: []
  });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  const DEPARTMENTS = [
     'Computer Science and Engineering', 
     'Information Technology',
     'Electronics and Communication Engineering',
     'Electrical and Electronics Engineering',
     'Mechanical Engineering',
     'Artificial Intelligence and Data Science',
     'Civil Engineering'
  ];

  useEffect(() => {
    const fetch = async () => {
      try {
        const cfg = { headers: { Authorization: `Bearer ${user.token}` } };
        const [appsRes, verificationRes] = await Promise.all([
          axios.get('http://localhost:5000/api/student/applications', cfg),
          axios.get('http://localhost:5000/api/student/verification-status', cfg)
        ]);
        
        setApps(appsRes.data);
        if (verificationRes.data) {
           setVerification(verificationRes.data);
           const profile = verificationRes.data;
           setForm({
              marks: profile.marks || '',
              cutoff: profile.cutoff || '',
              community: profile.community || 'OC',
              preferredLocation: profile.preferredLocation || '',
              preferredManagement: profile.preferredManagement || '',
              preferredCourses: profile.preferredCourses || []
           });
        }
      } catch (e) { 
         console.error("Dashboard Sync Error:", e);
         // If profile fails, verification stays null -> Locked
      }
      finally { setLoading(false); }
    };
    fetch();
  }, [user]);

  const handleSave = async (e) => {
    e.preventDefault(); 
    if (parseFloat(form.cutoff) > 200) { setMsg('❌ Cutoff cannot exceed 200'); return; }
    setSaving(true); setMsg('');
    try {
      const cfg = { headers: { Authorization: `Bearer ${user.token}` } };
      await axios.post('http://localhost:5000/api/student/details', form, cfg);
      
      if (verification?.verification_status === 'verified') {
        setMsg('✅ Profile updated! Your verified recommendations are ready.');
        setTimeout(() => navigate('/student/recommendations'), 2000);
      } else {
        setMsg('✅ Academic profile saved! Now complete your verification below to unlock colleges.');
      }
    } catch (err) { setMsg(err.response?.data?.message || 'Error saving'); }
    finally { setSaving(false); }
  };

  const toggleCourse = (c) => {
     setForm(prev => ({
        ...prev,
        preferredCourses: prev.preferredCourses.includes(c) 
           ? prev.preferredCourses.filter(item => item !== c)
           : [...prev.preferredCourses, c]
     }));
  };

  if (loading) {
     return (
        <Layout role="student">
           <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
              <div className="w-12 h-12 border-4 border-violet-600 border-t-transparent rounded-full animate-spin" />
              <p className="font-bold text-slate-400 font-medium">Authenticating & Syncing...</p>
           </div>
        </Layout>
     );
  }

  const approvedCount = apps.filter(a => a.status === 'approved').length;
  const statusStr = verification?.verification_status || 'pending_verification';
  const isVerified = statusStr.toLowerCase() === 'verified';

  return (
    <Layout role="student">
      <div className="p-6 lg:p-8">
        {/* Verification Banner */}
        {!isVerified && (
           <div className="mb-8 p-6 bg-amber-50 border-2 border-amber-200 rounded-[32px] flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl shadow-amber-100/20">
              <div className="flex items-center gap-5">
                 <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-amber-600 shadow-sm">
                    <ShieldAlert size={28} />
                 </div>
                 <div>
                    <h3 className="text-lg font-black text-amber-900">Verification Required</h3>
                    <p className="text-sm text-amber-700 font-medium whitespace-nowrap">Your profile is currently <span className="underline decoration-2 font-black uppercase text-amber-600">{statusStr.replace('_',' ')}</span></p>
                    <p className="text-[10px] text-amber-700 mt-0.5 opacity-70">Verified access is required for college search.</p>
                 </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                 <button onClick={() => window.location.reload()} className="px-6 py-3 bg-white text-amber-600 rounded-xl font-black text-xs hover:bg-slate-50 transition-all shadow-sm uppercase tracking-widest border border-amber-200">
                    Sync Status
                 </button>
                 <Link to="/student/verification" className="px-6 py-3 bg-amber-600 text-white rounded-xl font-black text-xs hover:bg-amber-700 transition-all shadow-lg shadow-amber-200 uppercase tracking-widest whitespace-nowrap text-center">
                    Verify Profile
                 </Link>
              </div>
           </div>
        )}

        {/* Welcome Banner */}
        <div className="bg-gradient-to-br from-violet-600 via-indigo-600 to-purple-700 rounded-2xl p-6 text-white mb-8 shadow-xl relative overflow-hidden">
          <div className="absolute inset-0 opacity-10" style={{backgroundImage: 'radial-gradient(circle at 80% 20%, white 0%, transparent 60%)'}} />
          <div className="relative z-10">
             <p className="text-violet-200 text-sm font-medium mb-1">Welcome back 👋</p>
             <h1 className="text-2xl font-bold">{user?.name || 'Student'}</h1>
             <p className="text-[10px] text-violet-200 opacity-60 font-mono mb-2">{user?.email}</p>
             <div className="flex items-center gap-2 mt-1">
                <p className="text-violet-200 text-sm">{isVerified ? 'Your profile is fully verified. Explore your recommendations!' : 'Complete your verification to access recommendations'}</p>
                {isVerified && <div className="bg-emerald-400 text-emerald-900 text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-tighter shadow-lg shadow-emerald-400/20 flex items-center gap-1"><BookOpen size={10}/>Verified</div>}
             </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard icon={Building2} label="Eligible Colleges" value={isVerified ? "Explore" : "Locked"} color={isVerified ? "bg-violet-500" : "bg-slate-300"} to={isVerified ? "/student/eligible" : "/student/verification"} />
          <StatCard icon={Star} label="Recommendations" value={isVerified ? "Top 20" : "Locked"} color={isVerified ? "bg-amber-500" : "bg-slate-300"} to={isVerified ? "/student/recommendations" : "/student/verification"} />
          <StatCard icon={ClipboardList} label="My Applications" value={apps.length} color="bg-indigo-500" to="/student/applications" />
          <StatCard icon={CheckCircle} label="Approved" value={approvedCount} color="bg-emerald-500" to="/student/applications" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* ── Profile Update Form ── */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <h2 className="text-lg font-bold text-slate-800 mb-1 flex items-center gap-2">
              <GraduationCap size={20} className="text-violet-600" /> Academic Profile
            </h2>
            <p className="text-xs text-slate-400 mb-5">Fill this to get personalized college recommendations</p>

            <form onSubmit={handleSave} className="space-y-4">
              {/* Row 1: Marks + Cutoff */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Marks (/600)</label>
                  <input type="number" max="600" placeholder="Max 600" value={form.marks}
                    onChange={e => setForm({ ...form, marks: e.target.value })}
                    className={`w-full border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 ${parseFloat(form.marks) > 600 ? 'border-red-500 ring-red-100' : 'border-slate-200 focus:ring-violet-500'}`} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1 text-rose-600">Engineering Cutoff (/200)</label>
                  <input type="number" step="0.5" max="200" placeholder="Max 200" value={form.cutoff}
                    onChange={e => setForm({ ...form, cutoff: e.target.value })}
                    className={`w-full border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 ${parseFloat(form.cutoff) > 200 ? 'border-red-500 ring-red-100' : 'border-slate-200 focus:ring-violet-500'}`} />
                </div>
              </div>

              {/* Dropdown for Courses */}
              <div className="relative">
                <label className="block text-xs font-semibold text-slate-500 mb-1 flex items-center justify-between">
                   <span>Preferred Departments (Multiple)</span>
                   <span className="text-[10px] text-violet-600 font-bold uppercase">{form.preferredCourses?.length || 0} selected</span>
                </label>
                
                {/* Custom Multi-select Dropdown */}
                <div className="min-h-[45px] w-full border border-slate-200 rounded-xl px-2 py-2 text-sm bg-white flex flex-wrap gap-1.5 focus-within:ring-2 focus-within:ring-violet-500 transition-all">
                   {form.preferredCourses?.length === 0 && <span className="text-slate-400 px-2 py-1">Select departments...</span>}
                   {form.preferredCourses?.map(dept => (
                      <span key={dept} className="bg-violet-100 text-violet-700 px-2.5 py-1 rounded-lg text-[10px] font-black flex items-center gap-1 border border-violet-200">
                         {dept}
                         <button type="button" onClick={() => toggleCourse(dept)} className="hover:text-violet-900"><X size={10}/></button>
                      </span>
                   ))}
                </div>

                <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-1.5 p-3 bg-slate-50 rounded-2xl border border-slate-100 max-h-48 overflow-y-auto custom-scrollbar shadow-inner">
                   {DEPARTMENTS.map(dept => {
                      const isSelected = form.preferredCourses?.includes(dept);
                      return (
                         <button key={dept} type="button" onClick={() => toggleCourse(dept)}
                          className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-all
                           ${isSelected ? 'bg-violet-600 text-white shadow-md' : 'bg-white text-slate-600 border border-slate-100 hover:border-violet-300'}`}>
                            {dept}
                            {isSelected && <CheckCircle size={12} />}
                         </button>
                      );
                   })}
                </div>
              </div>

              {/* Row 2: Community */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Community</label>
                <div className="flex gap-2 flex-wrap">
                  {['OC', 'BC', 'MBC', 'SC', 'ST'].map(c => (
                    <button key={c} type="button"
                      onClick={() => setForm({ ...form, community: c })}
                      className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-all ${form.community === c
                        ? 'bg-violet-600 text-white border-violet-600'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-violet-400'}`}>
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              {/* Row 3: Location */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1 flex items-center gap-1">
                  <MapPin size={11} /> Preferred District / City
                </label>
                <select value={form.preferredLocation}
                  onChange={e => setForm({ ...form, preferredLocation: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500">
                  <option value="">Any District</option>
                  {DISTRICTS.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>

              {/* Row 4: Management Preference */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1 flex items-center gap-1">
                  <Settings size={11} /> Preferred College Type
                </label>
                <div className="flex gap-2 flex-wrap">
                  {['', 'Government', 'Aided', 'Private'].map(m => (
                    <button key={m} type="button"
                      onClick={() => setForm({ ...form, preferredManagement: m })}
                      className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-all ${form.preferredManagement === m
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-400'}`}>
                      {m || 'Any Type'}
                    </button>
                  ))}
                </div>
              </div>

              {msg && (
                <p className={`text-sm font-medium ${msg.includes('✅') ? 'text-emerald-600' : 'text-red-500'}`}>{msg}</p>
              )}

              <button type="submit" disabled={saving || !form.cutoff}
                className="w-full bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white py-3 rounded-xl font-bold text-sm transition-all shadow-md disabled:opacity-50 disabled:cursor-not-allowed">
                {saving ? 'Saving...' : '🎯 Save & Get Recommendations'}
              </button>
            </form>
          </div>

          {/* ── Recent Applications ── */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
              <ClipboardList size={20} className="text-indigo-600" /> Recent Applications
            </h2>
            {apps.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-slate-400">
                <BookOpen size={40} className="mb-2 opacity-40" />
                <p className="text-sm">No applications yet.</p>
                <Link to="/student/recommendations" className="mt-3 text-violet-600 font-semibold text-sm hover:underline">
                  Get Recommendations →
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {apps.slice(0, 6).map(app => (
                  <div key={app._id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                    <div className="min-w-0 mr-3">
                      <p className="font-semibold text-sm text-slate-800 truncate">{app.collegeId?.collegeName || 'College'}</p>
                      <p className="text-xs text-slate-500 truncate">{app.courseId?.courseName}</p>
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold flex-shrink-0
                      ${app.status === 'approved' ? 'bg-emerald-100 text-emerald-700' :
                        app.status === 'rejected' ? 'bg-red-100 text-red-700' :
                        'bg-amber-100 text-amber-700'}`}>
                      {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                    </span>
                  </div>
                ))}
                <Link to="/student/applications" className="block text-center text-xs text-violet-600 font-semibold hover:underline mt-1">
                  View all →
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default StudentDashboard;
