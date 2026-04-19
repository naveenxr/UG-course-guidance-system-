import React, { useState, useContext } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import {
  LayoutDashboard, GraduationCap, Star, GitCompare, Building2,
  DollarSign, FileText, ClipboardList, LogOut, Menu, X, ChevronRight,
  Users, BookOpen, Settings, BarChart3, CheckSquare, Bell
} from 'lucide-react';

const studentNav = [
  { path: '/student', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/student/verification', label: 'Verification Center', icon: CheckSquare },
  { path: '/student/eligible', label: 'Eligible Colleges', icon: Building2 },
  { path: '/student/recommendations', label: 'Recommendations', icon: Star },
  { path: '/student/compare', label: 'Compare Colleges', icon: GitCompare },
  { path: '/student/fees', label: 'Fees Info', icon: DollarSign },
  { path: '/student/apply', label: 'Apply Admission', icon: FileText },
  { path: '/student/applications', label: 'My Applications', icon: ClipboardList },
];

const adminNav = [
  { path: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/admin/colleges', label: 'Manage Colleges', icon: Building2 },
  { path: '/admin/students', label: 'Manage Students', icon: Users },
  { path: '/admin/courses', label: 'Manage Courses', icon: BookOpen },
  { path: '/admin/cutoff', label: 'Manage Cutoffs', icon: GraduationCap },
  { path: '/admin/fees', label: 'Manage Fees', icon: DollarSign },
  { path: '/admin/applications', label: 'View Applications', icon: ClipboardList },
  { path: '/admin/seats', label: 'Seat Availability', icon: CheckSquare },
  { path: '/admin/reports', label: 'Reports', icon: BarChart3 },
];

const Sidebar = ({ role }) => {
  const [collapsed, setCollapsed] = useState(false);
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = role === 'student' ? studentNav : adminNav;
  const roleLabel = role === 'student' ? 'Student Portal' : 'Admin Portal';
  const roleColor = role === 'student' ? 'from-violet-600 to-indigo-700' : 'from-slate-800 to-slate-900';

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className={`flex flex-col h-screen bg-gradient-to-b ${roleColor} text-white transition-all duration-300 ${collapsed ? 'w-16' : 'w-64'} shadow-2xl flex-shrink-0`}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-white/10">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
              <GraduationCap size={18} />
            </div>
            <span className="font-bold text-sm leading-tight">UG Course<br/>Guidance</span>
          </div>
        )}
        <button onClick={() => setCollapsed(!collapsed)} className="p-1.5 rounded-lg hover:bg-white/10 transition-colors ml-auto">
          {collapsed ? <Menu size={18} /> : <X size={18} />}
        </button>
      </div>

      {/* User Info */}
      {!collapsed && (
        <div className="px-4 py-3 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center font-bold text-sm">
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-sm truncate">{user?.name || 'User'}</p>
              <p className="text-xs text-white/60 truncate">{roleLabel}</p>
            </div>
          </div>
        </div>
      )}

      {/* Nav Items */}
      <nav className="flex-1 py-4 overflow-y-auto scrollbar-none">
        {navItems.map(({ path, label, icon: Icon }) => {
          const active = location.pathname === path;
          return (
            <Link key={path} to={path}
              className={`flex items-center gap-3 mx-2 mb-1 px-3 py-2.5 rounded-xl transition-all duration-200 group relative
                ${active ? 'bg-white/20 shadow-lg' : 'hover:bg-white/10'}`}
              title={collapsed ? label : ''}
            >
              <Icon size={18} className={`flex-shrink-0 ${active ? 'text-white' : 'text-white/70 group-hover:text-white'}`} />
              {!collapsed && (
                <span className={`text-sm font-medium ${active ? 'text-white' : 'text-white/80 group-hover:text-white'}`}>{label}</span>
              )}
              {active && !collapsed && <ChevronRight size={14} className="ml-auto text-white/60" />}
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="p-3 border-t border-white/10">
        <button onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl hover:bg-red-500/20 transition-colors text-white/70 hover:text-red-300 group"
          title={collapsed ? 'Logout' : ''}
        >
          <LogOut size={18} className="flex-shrink-0" />
          {!collapsed && <span className="text-sm font-medium">Logout</span>}
        </button>
      </div>
    </div>
  );
};

const Layout = ({ children, role }) => {
  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <Sidebar role={role} />
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
};

export default Layout;
