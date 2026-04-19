import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import Layout from '../components/Layout';
import { useParams, Link } from 'react-router-dom';
import { Building2, MapPin, Star, BookOpen, Users, DollarSign, Award, ArrowLeft, CheckCircle } from 'lucide-react';

const CollegeDetails = () => {
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetch = async () => {
      try {
        const cfg = { headers: { Authorization: `Bearer ${user.token}` } };
        const res = await axios.get(`http://localhost:5000/api/student/college/${id}`, cfg);
        setData(res.data);
      } catch (err) { setError('Failed to load college details'); }
      finally { setLoading(false); }
    };
    fetch();
  }, [id, user]);

  const mgmtColor = { Government: 'text-teal-600 bg-teal-50', Aided: 'text-blue-600 bg-blue-50', Private: 'text-purple-600 bg-purple-50' };

  if (loading) return (
    <Layout role="student">
      <div className="p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-48 bg-slate-200 rounded-2xl" />
          <div className="h-32 bg-slate-100 rounded-2xl" />
        </div>
      </div>
    </Layout>
  );

  if (error || !data) return (
    <Layout role="student">
      <div className="p-8 text-center text-red-500">{error || 'Not found'}</div>
    </Layout>
  );

  const { college, courses, fees } = data;

  return (
    <Layout role="student">
      <div className="p-8">
        <Link to="/student/eligible" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-violet-600 mb-6 transition-colors">
          <ArrowLeft size={16} /> Back to Eligible Colleges
        </Link>

        {/* Hero */}
        <div className="bg-gradient-to-br from-violet-600 via-indigo-700 to-indigo-900 rounded-2xl p-8 text-white mb-6 shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-24 translate-x-24" />
          <div className="relative z-10">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className={`text-xs font-semibold px-3 py-1 rounded-full ${mgmtColor[college.management] || 'bg-white/20 text-white'}`}>
                    {college.management}
                  </span>
                  <span className="text-xs font-semibold px-3 py-1 rounded-full bg-white/10 text-white">{college.type}</span>
                </div>
                <h1 className="text-3xl font-black">{college.collegeName}</h1>
                <div className="flex items-center gap-2 mt-2 text-violet-200">
                  <MapPin size={15} /> <span className="text-sm">{college.location}</span>
                </div>
              </div>
              <div className="w-16 h-16 bg-white/20 rounded-2xl flex flex-col items-center justify-center">
                <Star size={18} className="text-amber-300 fill-amber-300" />
                <span className="font-black text-lg">{college.rankScore || '?'}</span>
                <span className="text-xs text-violet-200">Rank</span>
              </div>
            </div>
            {college.description && <p className="mt-4 text-sm text-violet-200 max-w-xl">{college.description}</p>}
          </div>
        </div>

        {/* Courses Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
              <BookOpen size={18} className="text-violet-600" /> Available Courses
            </h2>
            <div className="space-y-3">
              {courses.map(course => (
                <div key={course._id} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex items-center justify-between hover:shadow-md transition-all">
                  <div>
                    <h3 className="font-bold text-slate-800">{course.courseName}</h3>
                    <div className="flex items-center gap-4 mt-1 text-xs text-slate-500">
                      <span>Cutoff: <span className="font-semibold text-violet-600">{course.cutoffMarks}</span></span>
                      <span>Seats: <span className="font-semibold">{course.intakeCapacity}</span></span>
                    </div>
                  </div>
                  <Link to={`/student/apply?courseId=${course._id}&collegeId=${college._id}`}
                    className="px-4 py-2 bg-violet-600 text-white rounded-xl text-sm font-semibold hover:bg-violet-700 transition-colors">
                    Apply
                  </Link>
                </div>
              ))}
              {courses.length === 0 && <p className="text-slate-400 text-sm">No courses listed yet.</p>}
            </div>
          </div>

          <div className="space-y-4">
            {/* Fees Card */}
            {fees && (
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
                <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <DollarSign size={16} className="text-emerald-500" /> Fee Structure
                </h3>
                <div className="text-center mb-4">
                  <p className="text-3xl font-black text-emerald-600">₹{fees.totalFees?.toLocaleString()}</p>
                  <p className="text-xs text-slate-400">Total Fees per Year</p>
                </div>
                <div className="space-y-2">
                  {Object.entries(fees.breakdown || {}).filter(([,v]) => v > 0).map(([k, v]) => (
                    <div key={k} className="flex justify-between text-sm">
                      <span className="text-slate-500 capitalize">{k}</span>
                      <span className="font-semibold text-slate-700">₹{v.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
                {fees.scholarshipAvailable && (
                  <div className="mt-3 p-2.5 bg-emerald-50 rounded-xl flex items-start gap-2 text-xs text-emerald-700">
                    <CheckCircle size={14} className="flex-shrink-0 mt-0.5" />
                    <span><strong>Scholarship Available:</strong> {fees.scholarshipDetails || 'Contact college for details'}</span>
                  </div>
                )}
              </div>
            )}

            {/* Quick Info */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <h3 className="font-bold text-slate-800 mb-3">Quick Info</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-slate-500">Total Courses</span><span className="font-semibold">{courses.length}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Total Intake</span><span className="font-semibold">{courses.reduce((s, c) => s + c.intakeCapacity, 0)}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Management</span><span className="font-semibold">{college.management}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">College Type</span><span className="font-semibold">{college.type}</span></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default CollegeDetails;
