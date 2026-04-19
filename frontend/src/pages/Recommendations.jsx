import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import Layout from '../components/Layout';
import {
  Star, TrendingUp, MapPin, BookOpen, Award, Zap,
  Building2, IndianRupee, BadgeCheck,
  ExternalLink, ChevronDown, ChevronUp, Filter,
  Trophy, AlertTriangle, CheckCircle, ShieldAlert
} from 'lucide-react';
import { Link } from 'react-router-dom';

// ── Score colour helper ──────────────────────────────────────
const scoreColor = (pct) => {
  if (pct >= 80) return { bg: 'bg-emerald-500', text: 'text-emerald-700', light: 'bg-emerald-50 border-emerald-200' };
  if (pct >= 60) return { bg: 'bg-amber-500', text: 'text-amber-700', light: 'bg-amber-50 border-amber-200' };
  return { bg: 'bg-rose-400', text: 'text-rose-700', light: 'bg-rose-50 border-rose-200' };
};

const riskBadge = (risk) => {
  if (risk === 'Reach')    return 'bg-rose-100 text-rose-700 border border-rose-200';
  if (risk === 'On-track') return 'bg-amber-100 text-amber-700 border border-amber-200';
  return 'bg-emerald-100 text-emerald-700 border border-emerald-200';
};

const riskIcon = { 'Reach': AlertTriangle, 'On-track': TrendingUp, 'Safe': CheckCircle };

const mgmtBadge = (m) => {
  if (m === 'Government') return 'bg-blue-100 text-blue-700';
  if (m === 'Aided')      return 'bg-purple-100 text-purple-700';
  return 'bg-slate-100 text-slate-600';
};

const naacColor = (g) => {
  if (g === 'A++') return 'bg-emerald-600 text-white';
  if (g === 'A+')  return 'bg-emerald-500 text-white';
  if (g === 'A')   return 'bg-teal-500 text-white';
  if (g === 'B++') return 'bg-amber-500 text-white';
  return 'bg-slate-400 text-white';
};

// ── Breakdown bar display ────────────────────────────────────
const BreakdownBar = ({ label, score, max }) => (
  <div className="space-y-0.5">
    <div className="flex justify-between text-xs">
      <span className="text-slate-500">{label}</span>
      <span className="font-semibold text-slate-700">{score}/{max}</span>
    </div>
    <div className="w-full bg-slate-100 rounded-full h-1.5">
      <div className="h-1.5 rounded-full bg-violet-500 transition-all duration-500"
        style={{ width: `${(score / max) * 100}%` }} />
    </div>
  </div>
);

// ── Expanded college card ─────────────────────────────────────
const CollegeCard = ({ item, rank }) => {
  const [expanded, setExpanded] = useState(false);
  const { course, matchPercent, gap, riskLevel, scoreBreakdown, community } = item;
  const college = course.collegeId;
  const colors = scoreColor(matchPercent);
  const RiskIcon = riskIcon[riskLevel] || TrendingUp;

  const topRankColor = rank === 1 ? 'from-amber-400 to-yellow-300'
    : rank === 2 ? 'from-slate-400 to-slate-300'
    : rank === 3 ? 'from-orange-500 to-orange-400'
    : 'from-violet-100 to-indigo-100';

  const topRankTextColor = rank <= 3 ? 'text-white' : 'text-violet-600';

  return (
    <div className={`bg-white rounded-2xl border transition-all duration-300 overflow-hidden
      ${expanded ? 'shadow-xl border-violet-200' : 'shadow-sm border-slate-100 hover:shadow-md hover:border-violet-100'}`}>
      {/* ── Main Row ── */}
      <div className="flex items-stretch">
        {/* Rank badge */}
        <div className={`w-14 flex flex-col items-center justify-center bg-gradient-to-b ${topRankColor} flex-shrink-0 py-3`}>
          {rank <= 3 ? <Trophy size={16} className={topRankTextColor} /> : <span className="text-xs text-violet-400 font-bold">#</span>}
          <span className={`text-xl font-black mt-0.5 ${topRankTextColor}`}>{rank}</span>
        </div>

        {/* Main content */}
        <div className="flex-1 p-4 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-start gap-3">
            {/* College name & tags */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-bold text-slate-800 text-base leading-tight">{college?.collegeName}</h3>
                {college?.shortName && <span className="text-xs text-slate-400">({college.shortName})</span>}
              </div>
              <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                <span className="flex items-center gap-1 text-xs text-slate-500">
                  <MapPin size={10} /> {college?.location}, {college?.district}
                </span>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${mgmtBadge(college?.management)}`}>
                  {college?.management}
                </span>
                {college?.naacGrade && (
                  <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${naacColor(college.naacGrade)}`}>
                    NAAC {college.naacGrade}
                  </span>
                )}
                {college?.nbaAccredited && (
                  <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-blue-100 text-blue-700 flex items-center gap-0.5">
                    <BadgeCheck size={10} /> NBA
                  </span>
                )}
              </div>

              {/* Course */}
              <div className="flex items-center gap-1.5 mt-2 text-xs text-slate-600 font-medium">
                <BookOpen size={12} className="text-violet-500 flex-shrink-0" />
                <span className="truncate">{course.courseName}</span>
              </div>

              {/* Community cutoff */}
              <div className="flex items-center gap-3 mt-2 flex-wrap text-xs">
                <span className="bg-slate-50 border border-slate-100 rounded-lg px-2 py-1">
                  <span className="text-slate-400">Cutoff ({community}): </span>
                  <span className="font-bold text-slate-700">{course.cutoffCommunity || course.cutoffMarks}</span>
                </span>
                <span className="bg-slate-50 border border-slate-100 rounded-lg px-2 py-1">
                  <span className="text-slate-400">Gap: </span>
                  <span className="font-bold text-slate-700">+{gap?.toFixed(1)}</span>
                </span>
                <span className={`px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1 ${riskBadge(riskLevel)}`}>
                  <RiskIcon size={10} /> {riskLevel}
                </span>
              </div>
            </div>

            {/* Match score circle */}
            <div className="flex sm:flex-col items-center gap-3 sm:gap-0 flex-shrink-0">
              <div className="relative w-16 h-16">
                <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                  <circle cx="18" cy="18" r="15.9" fill="none" stroke="#f1f5f9" strokeWidth="3" />
                  <circle cx="18" cy="18" r="15.9" fill="none"
                    stroke={matchPercent >= 80 ? '#10b981' : matchPercent >= 60 ? '#f59e0b' : '#f87171'}
                    strokeWidth="3"
                    strokeDasharray={`${matchPercent} ${100 - matchPercent}`}
                    strokeLinecap="round" />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className={`text-sm font-black ${colors.text}`}>{matchPercent}%</span>
                </div>
              </div>
              <span className="text-xs text-slate-400 font-medium sm:text-center mt-1">Match</span>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="flex items-center gap-3 mt-3 flex-wrap">
            {college?.placementRate > 0 && (
              <div className="flex items-center gap-1 text-xs text-slate-500">
                <TrendingUp size={11} className="text-emerald-500" />
                <span>{college.placementRate}% Placement</span>
              </div>
            )}
            {college?.annualFees > 0 && (
              <div className="flex items-center gap-1 text-xs text-slate-500">
                <IndianRupee size={11} className="text-amber-500" />
                <span>₹{(college.annualFees / 1000).toFixed(0)}K/yr</span>
              </div>
            )}
            {college?.hostelAvailable && (
              <div className="flex items-center gap-1 text-xs text-emerald-600 font-medium">
                <Building2 size={11} />
                <span>Hostel</span>
              </div>
            )}
            {college?.establishedYear > 0 && (
              <div className="text-xs text-slate-400">Est. {college.establishedYear}</div>
            )}
          </div>

          {/* Action row */}
          <div className="flex items-center gap-2 mt-3 flex-wrap">
            <Link to={`/student/college/${college?._id}`}
              className="text-xs px-3 py-1.5 border border-violet-200 text-violet-600 rounded-lg hover:bg-violet-50 font-semibold transition-colors">
              View Details
            </Link>
            <Link to={`/student/apply?courseId=${course._id}&collegeId=${college?._id}`}
              className="text-xs px-3 py-1.5 bg-violet-600 text-white rounded-lg hover:bg-violet-700 font-semibold transition-colors">
              Apply Now
            </Link>
            {college?.website && (
              <a href={college.website} target="_blank" rel="noreferrer"
                className="text-xs px-3 py-1.5 border border-slate-200 text-slate-500 rounded-lg hover:bg-slate-50 font-medium transition-colors flex items-center gap-1">
                <ExternalLink size={10} /> Website
              </a>
            )}
            <button onClick={() => setExpanded(!expanded)}
              className="ml-auto text-xs text-slate-400 hover:text-violet-600 flex items-center gap-1 font-medium transition-colors">
              {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              {expanded ? 'Less' : 'Score Breakdown'}
            </button>
          </div>
        </div>
      </div>

      {/* ── Expanded Breakdown ── */}
      {expanded && (
        <div className="border-t border-slate-100 bg-slate-50/60 px-6 py-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2.5">
            <BreakdownBar label="Cutoff Match" score={scoreBreakdown?.cutoffMatch || 0} max={30} />
            <BreakdownBar label="College Rank" score={scoreBreakdown?.collegeRank || 0} max={25} />
            <BreakdownBar label="Course Preference" score={scoreBreakdown?.courseMatch || 0} max={20} />
            <BreakdownBar label="Location Preference" score={scoreBreakdown?.locationMatch || 0} max={15} />
            <BreakdownBar label="Management Type" score={scoreBreakdown?.managementMatch || 0} max={10} />
            <BreakdownBar label="NAAC Grade" score={scoreBreakdown?.naacGrade || 0} max={8} />
            <BreakdownBar label="Placement Rate" score={scoreBreakdown?.placement || 0} max={5} />
            <BreakdownBar label="NBA Accreditation" score={scoreBreakdown?.nba || 0} max={4} />
          </div>
          {college?.description && (
            <p className="text-xs text-slate-500 mt-3 italic leading-relaxed border-t border-slate-200 pt-3">
              {college.description}
            </p>
          )}
          {college?.facilities?.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-3">
              {college.facilities.map(f => (
                <span key={f} className="text-xs bg-white border border-slate-200 text-slate-600 px-2 py-0.5 rounded-md">{f}</span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ── Filter sidebar/top bar ────────────────────────────────────
const RISK_OPTIONS = ['All', 'Reach', 'On-track', 'Safe'];
const MGMT_OPTIONS = ['All', 'Government', 'Aided', 'Private'];
const NAAC_OPTIONS = ['All', 'A++', 'A+', 'A', 'B++', 'B+'];

const Recommendations = () => {
  const { user } = useContext(AuthContext);
  const [recs, setRecs] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterRisk, setFilterRisk] = useState('All');
  const [filterMgmt, setFilterMgmt] = useState('All');
  const [filterNaac, setFilterNaac] = useState('All');
  const [search, setSearch] = useState('');

  const [verification, setVerification] = useState(null);

  useEffect(() => {
    const fetchRecs = async () => {
      try {
        const cfg = { headers: { Authorization: `Bearer ${user.token}` } };

        // Always fetch verification status independently so Access Restricted
        // never shows for actually-verified students due to a recs API failure.
        const verRes = await axios.get('http://localhost:5000/api/student/verification-status', cfg);
        setVerification(verRes.data);

        // Only fetch recommendations if verified
        if (verRes.data?.verification_status === 'verified') {
          try {
            const res = await axios.get('http://localhost:5000/api/student/recommendations', cfg);
            setRecs(res.data);
            setFiltered(res.data);
          } catch (recErr) {
            setError(recErr.response?.data?.message || 'Failed to load recommendations');
          }
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load status');
      } finally { setLoading(false); }
    };
    fetchRecs();
  }, [user]);

  // Apply filters
  useEffect(() => {
    let result = [...recs];
    if (filterRisk !== 'All') result = result.filter(r => r.riskLevel === filterRisk);
    if (filterMgmt !== 'All') result = result.filter(r => r.course.collegeId?.management === filterMgmt);
    if (filterNaac !== 'All') result = result.filter(r => r.course.collegeId?.naacGrade === filterNaac);
    if (search.trim()) result = result.filter(r =>
      r.course.collegeId?.collegeName?.toLowerCase().includes(search.toLowerCase()) ||
      r.course.courseName?.toLowerCase().includes(search.toLowerCase())
    );
    setFiltered(result);
  }, [filterRisk, filterMgmt, filterNaac, search, recs]);

  const isVerified = verification?.verification_status === 'verified';

  if (loading) {
     return <Layout role="student"><div className="p-8 text-center">Loading status...</div></Layout>;
  }

  if (!isVerified) {
     return (
        <Layout role="student">
           <div className="p-8 max-w-2xl mx-auto py-20 text-center">
              <div className="w-24 h-24 bg-violet-100 rounded-[40px] flex items-center justify-center text-violet-600 mx-auto mb-8 shadow-2xl shadow-violet-100">
                 <ShieldAlert size={48} />
              </div>
              <h2 className="text-3xl font-black text-slate-800 mb-4 leading-tight">Access Restricted</h2>
              <p className="text-slate-500 text-lg mb-10 leading-relaxed font-medium">To protect Anna University standards, smart recommendations are only available for <span className="font-black text-slate-800">Verified Students</span>. Please upload your 12th marksheet for review.</p>
              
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
      <div className="p-6 lg:p-8 max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-md">
              <Zap size={20} className="text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-800">Smart Recommendations</h1>
              <p className="text-sm text-slate-500">AI-powered college matching based on your academic profile</p>
            </div>
          </div>

          {!loading && !error && recs.length > 0 && (
            <div className="mt-4 grid grid-cols-3 gap-3">
              <div className="bg-emerald-50 rounded-xl p-3 border border-emerald-100 text-center">
                <p className="text-2xl font-black text-emerald-700">{filtered.length}</p>
                <p className="text-xs text-emerald-600 font-medium">Matched Colleges</p>
              </div>
              <div className="bg-amber-50 rounded-xl p-3 border border-amber-100 text-center">
                <p className="text-2xl font-black text-amber-700">
                  {filtered.filter(r => r.matchPercent >= 80).length}
                </p>
                <p className="text-xs text-amber-600 font-medium">High Match (&ge;80%)</p>
              </div>
              <div className="bg-violet-50 rounded-xl p-3 border border-violet-100 text-center">
                <p className="text-2xl font-black text-violet-700">
                  {filtered.filter(r => r.riskLevel === 'Safe').length}
                </p>
                <p className="text-xs text-violet-600 font-medium">Safe Choices</p>
              </div>
            </div>
          )}
        </div>

        {/* Filters */}
        {!loading && !error && recs.length > 0 && (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 mb-6">
            <div className="flex items-center gap-2 mb-3">
              <Filter size={14} className="text-slate-400" />
              <span className="text-sm font-semibold text-slate-600">Filter Results</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {/* Search */}
              <input
                type="text"
                placeholder="Search college or course..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
              />
              {/* Risk Filter */}
              <select value={filterRisk} onChange={e => setFilterRisk(e.target.value)}
                className="border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400">
                {RISK_OPTIONS.map(o => <option key={o} value={o}>{o === 'All' ? 'All Risk Levels' : o}</option>)}
              </select>
              {/* Management Filter */}
              <select value={filterMgmt} onChange={e => setFilterMgmt(e.target.value)}
                className="border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400">
                {MGMT_OPTIONS.map(o => <option key={o} value={o}>{o === 'All' ? 'All Types' : o}</option>)}
              </select>
              {/* NAAC Filter */}
              <select value={filterNaac} onChange={e => setFilterNaac(e.target.value)}
                className="border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400">
                {NAAC_OPTIONS.map(o => <option key={o} value={o}>{o === 'All' ? 'All NAAC Grades' : `NAAC ${o}`}</option>)}
              </select>
            </div>
          </div>
        )}

        {/* Loading skeleton */}
        {loading && (
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl p-6 h-32 animate-pulse border border-slate-100 flex gap-4">
                <div className="w-14 h-full bg-slate-100 rounded-xl" />
                <div className="flex-1 space-y-3">
                  <div className="h-4 bg-slate-100 rounded w-2/3" />
                  <div className="h-3 bg-slate-100 rounded w-1/3" />
                  <div className="h-3 bg-slate-100 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error state */}
        {error && (
          <div className="bg-amber-50 border border-amber-200 text-amber-700 rounded-2xl p-8 text-center">
            <Award size={40} className="mx-auto mb-3 opacity-50" />
            <p className="font-bold text-lg mb-1">Profile Incomplete</p>
            <p className="text-sm opacity-80 mb-4">{error}</p>
            <Link to="/student" className="inline-block bg-amber-500 text-white px-5 py-2.5 rounded-xl font-semibold text-sm hover:bg-amber-600 transition-colors">
              Complete Your Profile →
            </Link>
          </div>
        )}

        {/* Results */}
        {!loading && !error && (
          <div className="space-y-4">
            {filtered.map((item, idx) => (
              <CollegeCard key={item.course._id} item={item} rank={idx + 1} />
            ))}

            {filtered.length === 0 && (
              <div className="text-center py-16 text-slate-400 bg-white rounded-2xl border border-slate-100">
                <Star size={48} className="mx-auto mb-3 opacity-30" />
                <p className="font-semibold text-slate-500">No matches found for the selected filters.</p>
                <button onClick={() => { setFilterRisk('All'); setFilterMgmt('All'); setFilterNaac('All'); setSearch(''); }}
                  className="mt-3 text-violet-600 text-sm font-medium hover:underline">
                  Clear all filters
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Recommendations;
