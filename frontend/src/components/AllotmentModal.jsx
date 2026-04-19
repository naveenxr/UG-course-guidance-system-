import React from 'react';
import {
  X, Printer, GraduationCap, MapPin, BadgeCheck, CalendarCheck,
  FileText, IndianRupee, AlertCircle, Building2, BookOpen, User,
  CheckCircle
} from 'lucide-react';

// ── Helper: generate admission dates from approval ──────────
const generateAdmissionDates = (approvedDate) => {
  const base = approvedDate ? new Date(approvedDate) : new Date();
  const fmt = (d) => d.toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });

  const reportingStart = new Date(base);
  reportingStart.setDate(reportingStart.getDate() + 3);

  const reportingEnd = new Date(base);
  reportingEnd.setDate(reportingEnd.getDate() + 10);

  const feeDeadline = new Date(base);
  feeDeadline.setDate(feeDeadline.getDate() + 15);

  const orientationDate = new Date(base);
  orientationDate.setDate(orientationDate.getDate() + 20);

  const classesStart = new Date(base);
  classesStart.setDate(classesStart.getDate() + 25);

  return {
    allotmentDate: fmt(base),
    reportingWindow: `${fmt(reportingStart)} – ${fmt(reportingEnd)}`,
    feeDeadline: fmt(feeDeadline),
    orientationDate: fmt(orientationDate),
    classesStart: fmt(classesStart),
  };
};

const AllotmentModal = ({ app, onClose }) => {
  if (!app) return null;

  const dates = generateAdmissionDates(app.updatedAt || app.createdAt);
  const allotmentNumber = `ALLOT-${(app.applicationId || '').replace('APP-', '')}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      {/* Backdrop */}
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" />

      {/* Modal */}
      <div className="relative bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
           onClick={(e) => e.stopPropagation()}
           style={{ animation: 'allotmentModalIn 0.3s ease-out' }}>
        
        {/* Header */}
        <div className="bg-gradient-to-br from-emerald-600 to-teal-600 rounded-t-3xl p-8 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2" />
          
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center">
                  <BadgeCheck size={24} />
                </div>
                <div>
                  <p className="text-emerald-100 text-xs font-semibold uppercase tracking-widest">Admission Approved</p>
                  <h2 className="text-xl font-extrabold mt-0.5">Seat Allotment Order</h2>
                </div>
              </div>
              <button onClick={onClose}
                className="w-9 h-9 bg-white/20 hover:bg-white/30 rounded-xl flex items-center justify-center transition-colors">
                <X size={18} />
              </button>
            </div>

            <div className="flex items-center gap-6 mt-6 text-sm flex-wrap">
              <div>
                <p className="text-emerald-200 text-xs">Allotment No.</p>
                <p className="font-bold text-lg">{allotmentNumber}</p>
              </div>
              <div className="w-px h-10 bg-white/20 hidden sm:block" />
              <div>
                <p className="text-emerald-200 text-xs">Application ID</p>
                <p className="font-bold text-lg">{app.applicationId}</p>
              </div>
              <div className="w-px h-10 bg-white/20 hidden sm:block" />
              <div>
                <p className="text-emerald-200 text-xs">Allotment Date</p>
                <p className="font-bold text-lg">{dates.allotmentDate}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="p-8 space-y-8">

          {/* Student & College Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
              <div className="flex items-center gap-2 mb-4">
                <User size={16} className="text-violet-500" />
                <h4 className="font-bold text-slate-700 text-sm">Student Details</h4>
              </div>
              <div className="space-y-2.5">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Name</span>
                  <span className="font-semibold text-slate-800">{app.studentId?.name || app.studentName || 'N/A'}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Email</span>
                  <span className="font-semibold text-slate-800 text-xs">{app.studentId?.email || app.studentEmail || 'N/A'}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Student ID</span>
                  <span className="font-semibold text-slate-800">{app.studentId?.studentId || 'N/A'}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Community</span>
                  <span className="font-semibold text-slate-800">{app.studentId?.community || 'N/A'}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Cutoff</span>
                  <span className="font-bold text-violet-600">{app.studentId?.cutoff || 'N/A'}</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
              <div className="flex items-center gap-2 mb-4">
                <Building2 size={16} className="text-teal-500" />
                <h4 className="font-bold text-slate-700 text-sm">College & Course</h4>
              </div>
              <div className="space-y-2.5">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">College</span>
                  <span className="font-semibold text-slate-800 text-right max-w-[180px] truncate">{app.collegeId?.collegeName || 'N/A'}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Location</span>
                  <span className="font-semibold text-slate-800">{app.collegeId?.location || 'N/A'}{app.collegeId?.district ? `, ${app.collegeId.district}` : ''}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Management</span>
                  <span className="font-semibold text-slate-800">{app.collegeId?.management || 'N/A'}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Course</span>
                  <span className="font-bold text-teal-600">{app.courseId?.courseName || 'N/A'}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Required Cutoff</span>
                  <span className="font-semibold text-slate-800">{app.courseId?.cutoffMarks || 'N/A'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Admission Process Timeline */}
          <div className="bg-gradient-to-b from-emerald-50 to-white border border-emerald-100 rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-5">
              <CalendarCheck size={18} className="text-emerald-600" />
              <h4 className="font-bold text-slate-800">Admission Process & Timeline</h4>
            </div>

            <div className="relative pl-6 space-y-0">
              {/* Timeline line */}
              <div className="absolute left-[11px] top-2 bottom-2 w-0.5 bg-emerald-200" />

              {[
                {
                  icon: <BadgeCheck size={14} />,
                  title: 'Seat Allotment Confirmed',
                  date: dates.allotmentDate,
                  desc: 'Your seat has been officially allotted. Proceed with the admission process.',
                  status: 'done'
                },
                {
                  icon: <Building2 size={14} />,
                  title: 'College Reporting & Document Verification',
                  date: dates.reportingWindow,
                  desc: 'Report to the college with original documents (10th, 12th marksheets, community certificate, transfer certificate, Aadhaar, passport photos).',
                  status: 'upcoming'
                },
                {
                  icon: <IndianRupee size={14} />,
                  title: 'Fee Payment Deadline',
                  date: dates.feeDeadline,
                  desc: 'Complete the tuition fee and other charges payment at the college office or online portal.',
                  status: 'upcoming'
                },
                {
                  icon: <GraduationCap size={14} />,
                  title: 'Orientation Day',
                  date: dates.orientationDate,
                  desc: 'Attend the college orientation programme. Hostel allocation and ID card distribution will take place.',
                  status: 'upcoming'
                },
                {
                  icon: <BookOpen size={14} />,
                  title: 'Classes Commence',
                  date: dates.classesStart,
                  desc: 'First day of the academic session. All students must be present.',
                  status: 'upcoming'
                }
              ].map((step, i) => (
                <div key={i} className="relative pb-6 last:pb-0">
                  <div className={`absolute -left-6 top-0 w-6 h-6 rounded-full flex items-center justify-center text-white z-10
                    ${step.status === 'done' ? 'bg-emerald-500 shadow-md shadow-emerald-200' : 'bg-slate-300'}`}>
                    {step.icon}
                  </div>
                  <div className="ml-4">
                    <div className="flex items-center gap-3 flex-wrap">
                      <h5 className={`font-bold text-sm ${step.status === 'done' ? 'text-emerald-700' : 'text-slate-700'}`}>
                        {step.title}
                      </h5>
                      <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full
                        ${step.status === 'done' ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'}`}>
                        {step.date}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed max-w-lg">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Documents Required */}
          <div className="bg-amber-50 border border-amber-100 rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <FileText size={16} className="text-amber-600" />
              <h4 className="font-bold text-amber-800 text-sm">Documents Required at Reporting</h4>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {[
                '10th Mark Sheet (Original)',
                '12th Mark Sheet (Original)',
                'Community Certificate',
                'Transfer Certificate',
                'Aadhaar Card (Xerox)',
                'Passport Size Photos (6)',
                'Income Certificate',
                'Allotment Order (This Page)'
              ].map((doc, i) => (
                <div key={i} className="flex items-center gap-2 text-xs text-amber-900">
                  <CheckCircle size={12} className="text-amber-500 flex-shrink-0" />
                  <span>{doc}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Important Notice */}
          <div className="bg-red-50 border border-red-100 rounded-2xl p-5">
            <div className="flex items-start gap-3">
              <AlertCircle size={18} className="text-red-500 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-red-800 text-sm mb-1">Important Notice</h4>
                <ul className="text-xs text-red-700 space-y-1 leading-relaxed">
                  <li>• Failure to report within the given window will result in automatic cancellation of allotment.</li>
                  <li>• Original documents will be retained by the college until course completion.</li>
                  <li>• Fee payment must be completed before the deadline to confirm admission.</li>
                  <li>• This allotment is subject to verification of original documents.</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3 pt-2">
            <button onClick={() => window.print()}
              className="flex-1 flex items-center justify-center gap-2 py-3.5 bg-emerald-600 text-white rounded-xl font-bold text-sm hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-600/20 hover:-translate-y-0.5">
              <Printer size={16} /> Print Allotment Order
            </button>
            <button onClick={onClose}
              className="flex-1 flex items-center justify-center gap-2 py-3.5 bg-slate-100 text-slate-700 rounded-xl font-bold text-sm hover:bg-slate-200 transition-all">
              Close
            </button>
          </div>
        </div>
      </div>

      {/* Animation style */}
      <style>{`
        @keyframes allotmentModalIn {
          from { opacity: 0; transform: scale(0.95) translateY(10px); }
          to   { opacity: 1; transform: scale(1) translateY(0); }
        }
      `}</style>
    </div>
  );
};

export default AllotmentModal;
