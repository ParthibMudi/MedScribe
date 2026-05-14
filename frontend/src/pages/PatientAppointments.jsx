import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Calendar, Clock, Activity } from 'lucide-react';

const API = "http://localhost:8001";

export default function PatientAppointments({ patientData }) {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const res = await axios.get(`${API}/appointments/patient/${patientData.patient.patient_id}`);
        setAppointments(res.data.appointments);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAppointments();
  }, [patientData]);

  return (
    <div className="animate-in fade-in">
       <div className="mb-8">
          <h2 className="text-2xl font-syne font-bold mb-2">My Appointments</h2>
          <p className="text-text-muted">Track your upcoming and past doctor visits.</p>
       </div>

       {loading ? (
          <div className="flex justify-center py-10"><span className="animate-spin w-8 h-8 rounded-full border-2 border-accent border-t-transparent" /></div>
       ) : appointments.length === 0 ? (
          <div className="text-center py-20 bg-surface border border-border-dark rounded-3xl">
             <Calendar size={48} className="mx-auto text-text-muted opacity-50 mb-4" />
             <p className="font-syne text-xl font-bold mb-2">No appointments scheduled</p>
          </div>
       ) : (
          <div className="space-y-4">
             {appointments.map((app) => (
                <div key={app.appointment_id} className="bg-surface2 border border-border-dark rounded-xl p-6 flex flex-col md:flex-row justify-between items-center transition-colors hover:border-accent/50">
                    <div className="mb-4 md:mb-0">
                        <h3 className="font-bold text-lg font-syne mb-1 text-text-main">Dr. {app.doctor_name || "Unknown"}</h3>
                         <div className="flex flex-wrap gap-4 text-xs text-text-muted font-medium mb-3">
                           <span className="flex items-center gap-1"><Activity size={12} className="text-accent2" /> {app.clinic_name || "Clinic"}</span>
                         </div>
                        <div className="flex flex-wrap gap-4 text-xs text-text-muted font-medium">
                           <span className="flex items-center gap-1"><Calendar size={12} /> {app.appointment_date}</span>
                           <span className="flex items-center gap-1 text-accent"><Clock size={12} /> {app.shift} Shift</span>
                        </div>
                     </div>
                     <span className={`text-xs font-bold uppercase tracking-widest px-4 py-2 rounded-lg border ${app.status === 'Pending' ? 'text-yellow-400 border-yellow-400/30 bg-yellow-400/10' : app.status === 'Confirmed' ? 'text-accent border-accent/30 bg-accent/10' : 'text-danger border-danger/30 bg-danger/10'}`}>
                        {app.status}
                     </span>
                </div>
             ))}
          </div>
       )}
    </div>
  );
}
