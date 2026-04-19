import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { UserPlus, User, Mail, Lock, GraduationCap, Building, ShieldCheck, ArrowRight } from 'lucide-react';

const Register = () => {
    const [formData, setFormData] = useState({ studentId: '', name: '', email: '', password: '', role: 'student' });
    const { register } = useContext(AuthContext);
    const navigate = useNavigate();
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');
        try {
            await register(formData.studentId, formData.name, formData.email, formData.password, formData.role);
            if (formData.role === 'student') navigate('/student');
            else navigate('/admin');
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed. Please check your details.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-row-reverse text-slate-800 bg-white font-sans selection:bg-teal-100 selection:text-teal-900">
            {/* Right Image Section - Hidden on small screens */}
            <div className="hidden lg:flex lg:w-1/2 relative bg-teal-900">
                <div className="absolute inset-0 z-0">
                    <img
                        src="https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=2070&auto=format&fit=crop"
                        alt="Students collaborating"
                        className="w-full h-full object-cover opacity-40 mix-blend-overlay"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-teal-950 via-teal-900/80 to-transparent"></div>
                </div>
                <div className="relative z-10 flex flex-col justify-end p-16 text-white h-full max-w-2xl">
                    <div className="flex items-center space-x-3 mb-8">
                        <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center">
                            <GraduationCap className="h-6 w-6 text-white" />
                        </div>
                        <span className="text-xl font-bold tracking-wider uppercase text-teal-100">UG Guidance</span>
                    </div>
                    <h1 className="text-5xl font-extrabold leading-tight mb-6">
                        Start Your Journey <br/><span className="text-teal-300">Towards Excellence.</span>
                    </h1>
                    <p className="text-lg text-teal-100 mb-10 leading-relaxed max-w-lg">
                        Join thousands of students who have discovered their perfect educational pathways through our data-driven guidance platform.
                    </p>
                    
                    <div className="mt-8 pt-8 border-t border-teal-800/50 flex space-x-12">
                        <div>
                            <p className="text-3xl font-bold text-white mb-1">500+</p>
                            <p className="text-teal-200 text-sm font-medium">Partner Colleges</p>
                        </div>
                        <div>
                            <p className="text-3xl font-bold text-white mb-1">10k+</p>
                            <p className="text-teal-200 text-sm font-medium">Student Successes</p>
                        </div>
                        <div>
                            <p className="text-3xl font-bold text-white mb-1">100%</p>
                            <p className="text-teal-200 text-sm font-medium">Verified Data</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Left Form Section */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-8 sm:p-12 lg:p-16 bg-slate-50 relative overflow-y-auto min-h-screen">
                {/* Mobile Header (Only visible on small screens) */}
                <div className="absolute top-8 left-8 lg:hidden flex items-center space-x-2">
                    <div className="w-10 h-10 bg-teal-600 rounded-lg flex items-center justify-center shadow-lg shadow-teal-600/20">
                        <GraduationCap className="h-5 w-5 text-white" />
                    </div>
                    <span className="text-lg font-bold text-slate-800">UG Guidance</span>
                </div>

                <div className="w-full max-w-xl my-auto py-12 lg:py-0">
                    <div className="mb-10 text-center lg:text-left mt-8 lg:mt-0">
                        <h2 className="text-3xl font-extrabold text-slate-900 mb-3 tracking-tight">Create an Account</h2>
                        <p className="text-slate-500 text-sm">Join the platform tailored for your educational growth.</p>
                    </div>

                    {error && (
                        <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-100 flex items-start space-x-3">
                            <div className="flex-1">
                                <p className="text-sm font-medium text-red-800">{error}</p>
                            </div>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-3">I am registering as a...</label>
                            <div className="grid grid-cols-3 gap-3">
                                {[
                                    { id: 'student', label: 'Student', icon: <User className="w-4 h-4 mb-2" /> },
                                    { id: 'admission_team', label: 'Admission Team', icon: <Building className="w-4 h-4 mb-2" /> },
                                    { id: 'system_admin', label: 'Admin', icon: <ShieldCheck className="w-4 h-4 mb-2" /> }
                                ].map((roleOption) => (
                                    <button
                                        key={roleOption.id}
                                        type="button"
                                        onClick={() => setFormData({ ...formData, role: roleOption.id })}
                                        className={`flex flex-col items-center justify-center p-4 rounded-xl text-xs font-bold uppercase tracking-wide transition-all duration-200 border-2 ${
                                            formData.role === roleOption.id
                                                ? 'bg-teal-50 border-teal-500 text-teal-700 shadow-sm'
                                                : 'bg-white border-slate-100 text-slate-500 hover:border-slate-300 hover:bg-slate-50'
                                        }`}
                                    >
                                        {React.cloneElement(roleOption.icon, { 
                                            className: `w-5 h-5 mb-2 ${formData.role === roleOption.id ? 'text-teal-600' : 'text-slate-400'}` 
                                        })}
                                        {roleOption.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-2">Full Name</label>
                                <div className="relative group">
                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                        <User className="h-5 w-5 text-slate-400 group-focus-within:text-teal-500 transition-colors" />
                                    </div>
                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        required
                                        className="block w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all duration-200"
                                        placeholder="John Doe"
                                    />
                                </div>
                            </div>
                            
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-2">Identification ID</label>
                                <div className="relative group">
                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                        <ShieldCheck className="h-5 w-5 text-slate-400 group-focus-within:text-teal-500 transition-colors" />
                                    </div>
                                    <input
                                        type="text"
                                        name="studentId"
                                        value={formData.studentId}
                                        onChange={handleChange}
                                        required
                                        className="block w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all duration-200"
                                        placeholder={formData.role === 'student' ? 'Student ID' : 'Staff ID'}
                                    />
                                </div>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-2">Email Address</label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                    <Mail className="h-5 w-5 text-slate-400 group-focus-within:text-teal-500 transition-colors" />
                                </div>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                    className="block w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all duration-200"
                                    placeholder="you@example.com"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-2">Secure Password</label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                    <Lock className="h-5 w-5 text-slate-400 group-focus-within:text-teal-500 transition-colors" />
                                </div>
                                <input
                                    type="password"
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    required
                                    className="block w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all duration-200"
                                    placeholder="••••••••"
                                />
                            </div>
                            <p className="text-xs text-slate-500 mt-2 ml-1">Must be at least 6 characters long.</p>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className={`w-full flex justify-center items-center py-3.5 px-4 mt-8 rounded-xl text-sm font-bold text-white transition-all duration-200 shadow-lg shadow-teal-600/30 ${
                                isLoading ? 'bg-teal-400 cursor-not-allowed' : 'bg-teal-600 hover:bg-teal-700 hover:shadow-teal-600/40 hover:-translate-y-0.5'
                            }`}
                        >
                            {isLoading ? (
                                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                            ) : (
                                <>
                                    Create Account <ArrowRight className="w-5 h-5 ml-2" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-8 pt-8 border-t border-slate-200 text-center">
                        <p className="text-sm text-slate-500">
                            Already have an account?{' '}
                            <Link to="/login" className="font-semibold text-teal-600 hover:text-teal-500 transition-colors">
                                Sign in instead
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Register;
