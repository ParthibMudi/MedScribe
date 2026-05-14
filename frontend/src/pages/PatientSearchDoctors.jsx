import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, MapPin, Calendar as CalIcon, Clock, CheckCircle } from 'lucide-react';

const API = "http://localhost:8001";

export default function PatientSearchDoctors({ patientData }) {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
     specialization: '',
     location: '',
     shift: ''
  });
  
  const [bookingDoc, setBookingDoc] = useState(null);
  const [bookingState, setBookingState] = useState({ date: '', shift: 'Morning', loading: false, success: false });

  const fetchDoctors = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.specialization) params.append('specialization', filters.specialization);
      if (filters.location) params.append('location', filters.location);
      if (filters.shift) params.append('shift', filters.shift);
      
      const res = await axios.get(`${API}/doctors?${params.toString()}`);
      setDoctors(res.data.doctors);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, [filters]);

  const handleBook = async () => {
     if(!bookingState.date) return alert("Select a date");
     setBookingState(prev => ({...prev, loading: true}));
     try {
       await axios.post(`${API}/appointments`, {
          doctor_id: bookingDoc.doctor_id,
          patient_id: patientData.patient.patient_id,
          appointment_date: bookingState.date,
          shift: bookingState.shift
       });
       setBookingState(prev => ({...prev, loading: false, success: true}));
       setTimeout(() => {
          setBookingDoc(null);
          setBookingState({ date: '', shift: 'Morning', loading: false, success: false });
       }, 3000);
     } catch(err) {
       alert("Failed to book");
       setBookingState(prev => ({...prev, loading: false}));
     }
  };

  return (
    <div className="animate-in fade-in">
       <div className="mb-8">
          <h2 className="text-2xl font-syne font-bold mb-2">Find a Doctor</h2>
          <p className="text-text-muted">Search by specialization, location, or availability.</p>
       </div>

       {/* Filters */}
       <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8 bg-surface2 border border-border-dark p-4 rounded-xl">
          <div className="relative">
             <Search size={16} className="absolute left-3 top-3 text-text-muted" />
             <input type="text" placeholder="Specialization (e.g. Dentist)" value={filters.specialization} onChange={e => setFilters({...filters, specialization: e.target.value})} className="w-full bg-surface border border-border-dark rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-accent" />
          </div>
          <div className="relative">
             <MapPin size={16} className="absolute left-3 top-3 text-text-muted" />
             <input type="text" placeholder="Location" value={filters.location} onChange={e => setFilters({...filters, location: e.target.value})} className="w-full bg-surface border border-border-dark rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-accent" />
          </div>
          <select value={filters.shift} onChange={e => setFilters({...filters, shift: e.target.value})} className="bg-surface border border-border-dark rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-accent text-text-main">
             <option value="">Any Shift</option>
             <option value="Morning">Morning</option>
             <option value="Evening">Evening</option>
          </select>
       </div>

       {/* Results */}
       {loading ? (
          <div className="flex justify-center py-10"><span className="animate-spin w-8 h-8 rounded-full border-2 border-accent border-t-transparent" /></div>
       ) : doctors.length === 0 ? (
          <div className="text-center py-10 text-text-muted">No doctors found matching criteria.</div>
       ) : (
          <div className="grid grid-cols-1 gap-4">
             {doctors.map(doc => (
                <div key={doc.doctor_id} className="bg-surface border border-border-dark rounded-xl p-6 flex flex-col md:flex-row justify-between items-center hover:border-accent/50 transition-colors">
                   <div className="mb-4 md:mb-0">
                      <h3 className="font-bold text-lg mb-1 font-syne">{doc.name}</h3>
                      <p className="text-text-muted text-sm flex gap-2 font-medium mb-3">
                         <span className="bg-surface2 px-2 py-0.5 rounded border border-border-dark">{doc.specialization || "General Practitioner"}</span>
                         <span className="bg-surface2 px-2 py-0.5 rounded border border-border-dark">{doc.clinic_name || "Private Clinic"}</span>
                      </p>
                      <div className="flex items-center gap-4 text-xs text-text-muted">
                         {doc.location_address && <span className="flex items-center gap-1"><MapPin size={12} /> {doc.location_address}</span>}
                         <span className="flex items-center gap-1 text-accent">
                            <Clock size={12} /> {[doc.availability_morning && "Morning", doc.availability_evening && "Evening"].filter(Boolean).join(" & ") || "Check Availability"}
                         </span>
                      </div>
                   </div>
                   <button onClick={() => setBookingDoc(doc)} className="bg-accent text-[#0a0e1a] font-bold py-2 px-6 rounded-lg text-sm transition-opacity hover:opacity-90">
                      Book Appointment
                   </button>
                </div>
             ))}
          </div>
       )}

       {/* Booking Modal */}
       {bookingDoc && (
          <div className="fixed inset-0 bg-bg/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
             <div className="bg-surface border border-border-dark w-full max-w-md rounded-2xl p-6 shadow-2xl relative">
                <button onClick={() => setBookingDoc(null)} className="absolute top-4 right-4 text-text-muted hover:text-text-main"><Search size={16} className="rotate-45" /></button>
                <h3 className="font-syne font-bold text-xl mb-1">Book Appointment</h3>
                <p className="text-text-muted text-sm mb-6">With {bookingDoc.name}</p>

                {bookingState.success ? (
                   <div className="text-center py-6">
                      <CheckCircle size={48} className="mx-auto text-accent mb-4" />
                      <p className="font-bold text-lg">Booking Requested!</p>
                      <p className="text-sm text-text-muted">The doctor will review your appointment.</p>
                   </div>
                ) : (
                   <div className="space-y-4">
                      <div>
                         <label className="block text-xs uppercase tracking-wider text-text-muted font-bold mb-2">Select Date</label>
                         <input type="date" min={new Date().toISOString().split('T')[0]} value={bookingState.date} onChange={e => setBookingState({...bookingState, date: e.target.value})} className="w-full bg-surface2 border border-border-dark p-3 rounded-xl focus:outline-none focus:border-accent" />
                      </div>
                      <div>
                         <label className="block text-xs uppercase tracking-wider text-text-muted font-bold mb-2">Select Shift</label>
                         <div className="flex gap-2">
                            <button onClick={() => setBookingState({...bookingState, shift: 'Morning'})} disabled={!bookingDoc.availability_morning} className={`flex-1 py-3 border rounded-xl font-medium text-sm transition-colors ${bookingState.shift === 'Morning' ? 'bg-accent/10 border-accent text-accent' : 'border-border-dark bg-surface2 text-text-muted'} ${!bookingDoc.availability_morning && 'opacity-50 cursor-not-allowed'}`}>
                               Morning
                            </button>
                            <button onClick={() => setBookingState({...bookingState, shift: 'Evening'})} disabled={!bookingDoc.availability_evening} className={`flex-1 py-3 border rounded-xl font-medium text-sm transition-colors ${bookingState.shift === 'Evening' ? 'bg-accent/10 border-accent text-accent' : 'border-border-dark bg-surface2 text-text-muted'} ${!bookingDoc.availability_evening && 'opacity-50 cursor-not-allowed'}`}>
                               Evening
                            </button>
                         </div>
                      </div>
                      <button onClick={handleBook} disabled={bookingState.loading || !bookingState.date} className="w-full bg-accent text-[#0a0e1a] font-bold py-3 mt-4 rounded-xl disabled:opacity-50 hover:opacity-90">
                         {bookingState.loading ? 'Requesting...' : 'Confirm Request'}
                      </button>
                   </div>
                )}
             </div>
          </div>
       )}
    </div>
  );
}
