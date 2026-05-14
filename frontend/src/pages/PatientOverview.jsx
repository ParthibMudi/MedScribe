import React from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { User, Mic, History, ArrowLeft, CheckCircle2 } from 'lucide-react';
import DashboardLayout from './DashboardLayout';

export default function PatientOverview() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { id } = useParams();

  // Protect route if someone directly navigates without state
  if (!state || !state.patient) {
    return (
      <DashboardLayout>
        <div className="p-12 text-center">
          <p className="text-text-muted">Invalid patient context.</p>
          <button onClick={() => navigate("/dashboard")} className="mt-4 text-accent hover:underline">Return to Search</button>
        </div>
      </DashboardLayout>
    );
  }

  const { patient, status } = state;

  return (
    <DashboardLayout>
      <div className="p-6 md:p-12 max-w-4xl mx-auto w-full">
        <button 
          onClick={() => navigate("/dashboard")}
          className="flex items-center gap-2 text-text-muted hover:text-text-main transition-colors mb-8"
        >
          <ArrowLeft size={16} /> Back to Search
        </button>

        {status === 'created' && (
          <div className="mb-8 p-4 bg-accent/10 border border-accent/20 rounded-xl flex items-center gap-3">
             <CheckCircle2 className="text-accent" />
             <div>
                <p className="text-text-main font-bold">New Patient Successfully Registered</p>
                <p className="text-text-muted text-sm">Please write their new 4-letter ID on their Medical Card.</p>
             </div>
          </div>
        )}

        <div className="bg-surface2 border border-border-dark p-8 rounded-2xl mb-10 flex flex-col md:flex-row items-center md:items-start gap-8 relative overflow-hidden">
           {/* Abstract Circle */}
           <div className="absolute right-[-20%] top-[-50%] w-64 h-64 bg-accent/5 rounded-full blur-[40px]" />

           <div className="w-24 h-24 bg-surface border border-border-dark rounded-full shrink-0 flex items-center justify-center relative z-10">
              <User size={40} className="text-text-muted" />
           </div>
           
           <div className="flex-1 relative z-10 text-center md:text-left">
              <h2 className="text-3xl font-syne font-bold text-text-main mb-2">{patient.name}</h2>
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-6 text-sm text-text-muted">
                 <p><span className="font-semibold text-text-main">DOB:</span> {patient.dob}</p>
                 <p><span className="font-semibold text-text-main">Registered:</span> {new Date(patient.created_at).toLocaleDateString()}</p>
              </div>
           </div>

           <div className="shrink-0 text-center relative z-10">
              <p className="text-xs text-text-muted font-bold uppercase tracking-widest mb-1">Patient ID</p>
              <div className="bg-[#0a0e1a] border border-border-dark px-6 py-3 rounded-xl font-mono text-2xl font-bold tracking-[0.2em] text-accent">
                 {patient.patient_id}
              </div>
           </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <button 
            onClick={() => navigate(`/record/${patient.patient_id}`, { state: { patient } })}
            className="group bg-surface2 border border-border-dark p-8 rounded-2xl hover:border-accent hover:bg-accent/5 transition-all text-left relative overflow-hidden"
          >
             <div className="w-12 h-12 bg-accent/20 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Mic className="text-accent" />
             </div>
             <h3 className="font-syne font-bold text-xl text-text-main mb-2">New Clinical Visit</h3>
             <p className="text-text-muted text-sm">Start recording a conversation to generate an AI clinical note.</p>
          </button>

          <button 
            onClick={() => navigate(`/history/${patient.patient_id}`, { state: { patient } })}
            className="group bg-surface2 border border-border-dark p-8 rounded-2xl hover:border-accent2 hover:bg-accent2/5 transition-all text-left relative overflow-hidden"
          >
             <div className="w-12 h-12 bg-accent2/20 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <History className="text-accent2" />
             </div>
             <h3 className="font-syne font-bold text-xl text-text-main mb-2">Lifetime History</h3>
             <p className="text-text-muted text-sm">View all past notes, transcriptions, and handwritten prescriptions.</p>
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
}
