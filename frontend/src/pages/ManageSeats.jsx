import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import Layout from '../components/Layout';
import { CheckSquare, BookOpen, Building2, AlertTriangle, Pencil, Check, X } from 'lucide-react';

const ManageSeats = () => {
  const { user } = useContext(AuthContext);
  const [seats, setSeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editId, setEditId] = useState(null);
  const [editVals, setEditVals] = useState({ totalSeats: '', availableSeats: '' });
  const [saving, setSaving] = useState(false);

  const cfg = { headers: { Authorization: `Bearer ${user.token}` } };

  const load = async () => {
    setLoading(true);
    try { const r = await axios.get('http://localhost:5000/api/admin/seats', cfg); setSeats(r.data); }
    catch (e) { console.error(e); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const startEdit = (seat) => { setEditId(seat._id); setEditVals({ totalSeats: seat.totalSeats, availableSeats: seat.availableSeats }); };
  const cancelEdit = () => { setEditId(null); };

  const saveEdit = async (id) => {
    setSaving(true);
    try {
      await axios.put(`http://localhost:5000/api/admin/seat/${id}`, { totalSeats: +editVals.totalSeats, availableSeats: +editVals.availableSeats }, cfg);
      setSeats(prev => prev.map(s => s._id === id ? { ...s, ...editVals, totalSeats: +editVals.totalSeats, availableSeats: +editVals.availableSeats } : s));
      cancelEdit();
    } catch (e) { alert('Update failed: ' + (e.response?.data?.message || e.message)); }
    finally { setSaving(false); }
  };

  const occupancyPct = (seat) => seat.totalSeats ? Math.round(((seat.totalSeats - seat.availableSeats) / seat.totalSeats) * 100) : 0;

  return (
    <Layout role="admin">
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <CheckSquare className="text-teal-600" size={26}/> Seat Availability
          </h1>
          <p className="text-slate-500 text-sm mt-1">Monitor and update seat availability for each course</p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {[...Array(6)].map((_,i)=><div key={i} className="bg-white rounded-2xl h-36 animate-pulse border border-slate-100"/>)}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {seats.map(seat => {
              const pct = occupancyPct(seat);
              const low = seat.availableSeats <= 5;
              const editing = editId === seat._id;

              return (
                <div key={seat._id} className={`bg-white rounded-2xl border shadow-sm hover:shadow-md transition-all p-5 ${low ? 'border-red-200' : 'border-slate-100'}`}>
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="flex items-center gap-1.5 text-sm font-bold text-slate-800">
                        <BookOpen size={14} className="text-violet-500"/>
                        {seat.courseId?.courseName || 'Course'}
                      </div>
                      <div className="flex items-center gap-1 text-xs text-slate-400 mt-0.5">
                        <Building2 size={11}/>
                        {seat.courseId?.collegeId?.collegeName || '—'}
                      </div>
                    </div>
                    <div className="flex gap-1">
                      {editing ? (
                        <>
                          <button onClick={() => saveEdit(seat._id)} disabled={saving} className="p-1.5 bg-emerald-100 text-emerald-600 hover:bg-emerald-200 rounded-lg">
                            {saving ? <div className="w-3.5 h-3.5 border-2 border-emerald-300 border-t-emerald-600 rounded-full animate-spin"/> : <Check size={13}/>}
                          </button>
                          <button onClick={cancelEdit} className="p-1.5 bg-slate-100 text-slate-500 hover:bg-slate-200 rounded-lg"><X size={13}/></button>
                        </>
                      ) : (
                        <button onClick={() => startEdit(seat)} className="p-1.5 hover:bg-violet-50 text-violet-500 rounded-lg"><Pencil size={13}/></button>
                      )}
                    </div>
                  </div>

                  {editing ? (
                    <div className="grid grid-cols-2 gap-2 mb-3">
                      <div>
                        <label className="text-xs text-slate-400 block mb-1">Total Seats</label>
                        <input type="number" value={editVals.totalSeats} onChange={e=>setEditVals({...editVals,totalSeats:e.target.value})}
                          className="w-full border border-violet-300 rounded-xl px-3 py-2 text-sm font-bold text-center focus:outline-none focus:ring-2 focus:ring-violet-500"/>
                      </div>
                      <div>
                        <label className="text-xs text-slate-400 block mb-1">Available</label>
                        <input type="number" value={editVals.availableSeats} onChange={e=>setEditVals({...editVals,availableSeats:e.target.value})}
                          className="w-full border border-violet-300 rounded-xl px-3 py-2 text-sm font-bold text-center focus:outline-none focus:ring-2 focus:ring-violet-500"/>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-end justify-between mb-2">
                      <div>
                        <p className="text-3xl font-black text-slate-800">{seat.availableSeats}</p>
                        <p className="text-xs text-slate-400">of {seat.totalSeats} available</p>
                      </div>
                      {low && (
                        <div className="flex items-center gap-1 text-xs font-semibold text-red-500 bg-red-50 px-2 py-1 rounded-lg">
                          <AlertTriangle size={12}/> Low
                        </div>
                      )}
                    </div>
                  )}

                  {/* Occupancy bar */}
                  <div className="mt-3">
                    <div className="flex justify-between text-xs text-slate-400 mb-1">
                      <span>Occupancy</span><span className="font-semibold">{pct}%</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2">
                      <div className={`h-2 rounded-full transition-all duration-700 ${pct >= 90 ? 'bg-red-500' : pct >= 70 ? 'bg-amber-400' : 'bg-teal-400'}`}
                        style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                </div>
              );
            })}
            {seats.length === 0 && (
              <div className="col-span-3 bg-white rounded-2xl border border-slate-100 p-16 text-center text-slate-400">
                <CheckSquare size={48} className="mx-auto mb-3 opacity-30"/>
                <p>No seat records. Add courses to auto-generate seat records.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default ManageSeats;
