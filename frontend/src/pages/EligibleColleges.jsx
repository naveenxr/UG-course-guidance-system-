import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import Layout from '../components/Layout';
import { Building2, MapPin, BookOpen, Star, ChevronRight, Search, Filter, ShieldAlert } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

const EligibleColleges = () => {
  const { user } = useContext(AuthContext);
  const [courses, setCourses] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [managementFilter, setManagementFilter] = useState('All');
  const navigate = useNavigate();

  const [verification, setVerification] = useState(null);

  useEffect(() => {
    const fetch = async () => {
      try {
        const cfg = { headers: { Authorization: `Bearer ${user.token}` } };

        // Always fetch verification status first — independent of other API calls
        const verRes = await axios.get('http://localhost:5000/api/student/verification-status', cfg);
        setVerification(verRes.data);

        // Only load colleges if student is verified
        if (verRes.data?.verification_status === 'verified') {
          try {
            const res = await axios.get('http://localhost:5000/api/student/eligible', cfg);
            setCourses(res.data);
            setFiltered(res.data);
          } catch (eligErr) {
            setError(eligErr.response?.data?.message || 'Could not load. Please complete your profile first.');
          }
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Could not load status.');
      } finally { setLoading(false); }
    };
    fetch();
  }, [user]);

  useEffect(() => {
    let result = courses;
    if (search) result = result.filter(c =>
      c.courseName?.toLowerCase().includes(search.toLowerCase()) ||
      c.collegeId?.collegeName?.toLowerCase().includes(search.toLowerCase()) ||
      c.collegeId?.location?.toLowerCase().includes(search.toLowerCase())
    );
    if (managementFilter !== 'All') result = result.filter(c => c.collegeId?.management === managementFilter);
    setFiltered(result);
  }, [search, managementFilter, courses]);

  const managementTypes = ['All', 'Government', 'Aided', 'Private'];
  const mgmtColor = { Government: 'bg-teal-100 text-teal-700', Aided: 'bg-blue-100 text-blue-700', Private: 'bg-purple-100 text-purple-700' };

  const isVerified = verification?.verification_status === 'verified';

  if (loading) {
     return <Layout role="student"><div className="p-8 text-center pt-20 font-bold text-slate-400">Syncing with Anna University Database...</div></Layout>;
  }

  if (!isVerified) {
     return (
        <Layout role="student">
           <div className="p-8 max-w-2xl mx-auto py-20 text-center">
              <div className="w-24 h-24 bg-amber-100 rounded-[40px] flex items-center justify-center text-amber-600 mx-auto mb-8 shadow-2xl shadow-amber-100">
                 <ShieldAlert size={48} />
              </div>
              <h2 className="text-3xl font-black text-slate-800 mb-4 leading-tight">Identity Verification Required</h2>
              <p className="text-slate-500 text-lg mb-10 leading-relaxed font-medium">For secure admissions, the college database is only accessible to <span className="font-black text-slate-800">Anna University Verified Students</span>. Complete your document submission to proceed.</p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <button onClick={() => window.location.reload()} className="px-10 py-5 bg-violet-600 text-white rounded-[32px] font-black hover:bg-violet-700 transition-all shadow-xl shadow-violet-200 uppercase tracking-widest text-sm">
                     Check Status
                  </button>
                  <Link to="/student" className="px-10 py-5 border-2 border-slate-100 text-slate-400 rounded-[32px] font-black hover:bg-slate-50 transition-all uppercase tracking-widest text-sm">
                     Dashboard
                  </Link>
              </div>
           </div>
        </Layout>
     );
  }

  return (
    <Layout role="student">
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Building2 className="text-violet-600" size={26} /> Eligible Colleges
          </h1>
          <p className="text-slate-500 text-sm mt-1">Colleges and courses you are eligible to apply based on your cutoff marks</p>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search by college, course or location..."
              className="w-full pl-9 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 bg-white" />
          </div>
          <div className="flex gap-2">
            {managementTypes.map(t => (
              <button key={t} onClick={() => setManagementFilter(t)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${managementFilter === t ? 'bg-violet-600 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
                {t}
              </button>
            ))}
          </div>
        </div>

        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => <div key={i} className="bg-white rounded-2xl p-6 h-48 animate-pulse border border-slate-100" />)}
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-5 text-center">
            <p className="font-semibold">{error}</p>
            <button onClick={() => navigate('/student')} className="mt-2 text-sm text-red-500 underline">Update your profile →</button>
          </div>
        )}

        {!loading && !error && (
          <>
            <p className="text-sm text-slate-500 mb-4"><span className="font-semibold text-slate-700">{filtered.length}</span> courses found</p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map(course => (
                <div key={course._id} className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 overflow-hidden">
                  {/* College type badge */}
                  <div className="h-2 bg-gradient-to-r from-violet-500 to-indigo-600" />
                  <div className="p-5">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h3 className="font-bold text-slate-800">{course.collegeId?.collegeName || 'College'}</h3>
                        <div className="flex items-center gap-1 mt-0.5 text-slate-500 text-xs">
                          <MapPin size={12} /> {course.collegeId?.location || 'N/A'}
                        </div>
                      </div>
                      <span className={`text-xs font-semibold px-2 py-1 rounded-lg ml-2 ${mgmtColor[course.collegeId?.management] || 'bg-gray-100 text-gray-600'}`}>
                        {course.collegeId?.management}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 mb-4 p-2.5 bg-slate-50 rounded-xl">
                      <BookOpen size={14} className="text-violet-500" />
                      <span className="text-sm font-medium text-slate-700">{course.courseName}</span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs mb-4">
                      <div className="bg-slate-50 rounded-lg p-2">
                        <p className="text-slate-400">Cutoff</p>
                        <p className="font-bold text-slate-700">{course.cutoffMarks}</p>
                      </div>
                      <div className="bg-slate-50 rounded-lg p-2">
                        <p className="text-slate-400">Intake</p>
                        <p className="font-bold text-slate-700">{course.intakeCapacity} seats</p>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Link to={`/student/college/${course.collegeId?._id}`}
                        className="flex-1 text-center text-sm py-2 border border-violet-200 text-violet-600 rounded-xl hover:bg-violet-50 transition-colors font-medium">
                        Details
                      </Link>
                      <Link to={`/student/apply?courseId=${course._id}&collegeId=${course.collegeId?._id}`}
                        className="flex-1 text-center text-sm py-2 bg-violet-600 text-white rounded-xl hover:bg-violet-700 transition-colors font-medium">
                        Apply
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
              {filtered.length === 0 && (
                <div className="col-span-3 text-center py-16 text-slate-400">
                  <Building2 size={48} className="mx-auto mb-3 opacity-30" />
                  <p>No colleges found for your search criteria</p>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </Layout>
  );
};

export default EligibleColleges;
