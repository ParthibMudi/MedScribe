import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Calendar, Clock, CheckCircle, XCircle } from 'lucide-react';
import DashboardLayout from './DashboardLayout';

const API = "http://localhost:8001";

export default function DoctorAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAppointments = async () => {
    const doctorId = localStorage.getItem('medscribe_doctor_id');
    if (!doctorId) return;
    try {
      const res = await axios.get(`${API}/appointments/doctor/${doctorId}`);
      setAppointments(res.data.appointments);
    } catch (err) {
      console.error("Failed to load appointments", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const handleStatusUpdate = async (id, status) => {
    try {
      await axios.put(`${API}/appointments/${id}/status`, { status });
      fetchAppointments();
    } catch (err) {
      console.error("Status update failed", err);
    }
  };

  return (
    <DashboardLayout>
      <div className="p-6 md:p-12 max-w-5xl mx-auto w-full">
        <h1 className="text-3xl font-syne font-bold text-text-main mb-2">My Appointments</h1>
        <p className="text-text-muted mb-10">Manage patient booking requests.</p>

        {loading ? (
          <div className="flex justify-center my-12">
             <span className="inline-block w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
          </div>
        ) : appointments.length === 0 ? (
           <div className="text-center py-20 bg-surface border border-border-dark rounded-3xl">
              <Calendar size={48} className="mx-auto text-text-muted opacity-50 mb-4" />
              <p className="font-syne text-xl font-bold mb-2">No appointments found</p>
           </div>
        ) : (
          <div className="space-y-4">
            {appointments.map(app => (
              <div key={app.appointment_id} className="bg-surface2 border border-border-dark rounded-xl p-6 flex flex-col md:flex-row justify-between items-center transition-colors hover:border-accent/50">
                 <div className="mb-4 md:mb-0">
                    <h3 className="font-bold text-lg font-syne mb-1">{app.patient_name}</h3>
                    <div className="flex flex-wrap gap-4 text-xs text-text-muted font-medium">
                       <span className="flex items-center gap-1"><Calendar size={12} /> {app.appointment_date}</span>
                       <span className="flex items-center gap-1"><Clock size={12} /> {app.shift} Shift</span>
                       <span className="px-2 py-0.5 rounded-full bg-surface border border-border-dark">ID: {app.patient_id}</span>
                    </div>
                 </div>
                 
                 <div className="flex items-center gap-6">
                    <span className={`text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full border ${app.status === 'Pending' ? 'text-yellow-400 border-yellow-400/30 bg-yellow-400/10' : app.status === 'Confirmed' ? 'text-accent border-accent/30 bg-accent/10' : 'text-danger border-danger/30 bg-danger/10'}`}>
                       {app.status}
                    </span>

                    {app.status === 'Pending' && (
                       <div className="flex gap-2">
                          <button onClick={() => handleStatusUpdate(app.appointment_id, 'Confirmed')} className="w-10 h-10 rounded-lg bg-surface border border-border-dark hover:border-accent hover:text-accent flex items-center justify-center transition-colors">
                             <CheckCircle size={18} />
                          </button>
                          <button onClick={() => handleStatusUpdate(app.appointment_id, 'Cancelled')} className="w-10 h-10 rounded-lg bg-surface border border-border-dark hover:border-danger hover:text-danger flex items-center justify-center transition-colors">
                             <XCircle size={18} />
                          </button>
                       </div>
                    )}
                 </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
