import React, { useState } from 'react';
import axios from 'axios';
import { ArrowLeft, Clock, FileText, FileImage, Download, Activity, Lock, Search, Calendar, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import PatientSearchDoctors from './PatientSearchDoctors';
import PatientAppointments from './PatientAppointments';

const API = "http://localhost:8001";
const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";
const isDemoMode = !clientId || clientId.includes("dummy");

export default function PatientAccess() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", dob: "", patient_id: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [data, setData] = useState(null); // { patient, records }
  const [activeTab, setActiveTab] = useState('records'); // 'records' | 'search' | 'appointments'

  const handleAccess = async (e) => {
    e.preventDefault();
    setLoading(true); setError("");
    try {
      const res = await axios.post(`${API}/get-patient-history`, form);
      setData(res.data);
    } catch (err) {
      setError(err.response?.data?.detail || "Invalid credentials. Record not found.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setLoading(true); setError("");
    try {
      const res = await axios.post(`${API}/auth/google/patient`, {
        credential: credentialResponse.credential
      });
      // Try to fetch patient history assuming they are now authenticated
      const historyRes = await axios.post(`${API}/get-patient-history`, {
         name: res.data.patient.name,
         dob: res.data.patient.dob,
         patient_id: res.data.patient.patient_id
      });
      setData(historyRes.data);
    } catch (err) {
      setError(err.response?.data?.detail || "Google authentication failed");
    } finally {
      setLoading(false);
    }
  };

  if (data) {
    const { patient, records } = data;
    return (
      <div className="flex bg-bg min-h-screen text-text-main flex-col md:flex-row">
        {/* Patient Sidebar */}
        <div className="w-full md:w-64 flex-shrink-0 bg-surface border-b md:border-b-0 md:border-r border-border-dark flex flex-col p-6 sticky top-0 z-50 md:h-screen">
            <div className="flex items-center gap-3 mb-8 pb-6 border-b border-border-dark">
                <div className="w-8 h-8 rounded bg-accent/20 flex items-center justify-center border border-accent/20">
                    <User size={18} className="text-accent" />
                </div>
                <span className="font-syne font-bold text-lg">My <span className="text-accent">Portal</span></span>
            </div>
            <div className="flex md:flex-col gap-2 overflow-x-auto md:overflow-visible pb-2 mb-auto shrink-0 scrollbar-hide">
                <button onClick={() => setActiveTab('records')} className={`flex items-center gap-3 p-3 rounded-xl transition-all whitespace-nowrap ${activeTab === 'records' ? 'bg-accent/10 border border-accent/20 text-accent' : 'text-text-muted hover:bg-surface2 hover:text-text-main'}`}>
                    <Clock size={18} /> <span className="font-medium text-sm">My Records</span>
                </button>
                <button onClick={() => setActiveTab('search')} className={`flex items-center gap-3 p-3 rounded-xl transition-all whitespace-nowrap ${activeTab === 'search' ? 'bg-accent/10 border border-accent/20 text-accent' : 'text-text-muted hover:bg-surface2 hover:text-text-main'}`}>
                    <Search size={18} /> <span className="font-medium text-sm">Find Doctor</span>
                </button>
                <button onClick={() => setActiveTab('appointments')} className={`flex items-center gap-3 p-3 rounded-xl transition-all whitespace-nowrap ${activeTab === 'appointments' ? 'bg-accent/10 border border-accent/20 text-accent' : 'text-text-muted hover:bg-surface2 hover:text-text-main'}`}>
                    <Calendar size={18} /> <span className="font-medium text-sm">Appointments</span>
                </button>
            </div>
            <div className="hidden md:block mt-auto pt-6 border-t border-border-dark">
                <button onClick={() => setData(null)} className="w-full flex items-center justify-center gap-2 p-3 rounded-xl text-text-muted border border-border-dark hover:border-danger hover:text-danger transition-all text-sm font-medium">
                    <ArrowLeft size={16} /> Exit Secure Portal
                </button>
            </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 md:p-12 relative overflow-hidden">
          <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-accent/5 rounded-full blur-[100px] z-0" />
          <div className="max-w-4xl mx-auto relative z-10">

            <div className="bg-surface border border-border-dark rounded-2xl p-8 mb-10 flex flex-col md:flex-row justify-between items-center shadow-2xl">
               <div className="text-center md:text-left mb-4 md:mb-0">
                 <h1 className="font-syne font-bold text-2xl md:text-3xl mb-1">{patient.name}</h1>
                 <div className="text-text-muted text-sm font-mono tracking-widest uppercase">Medical Record Vault</div>
               </div>
               <div className="bg-[#0a0e1a] px-6 py-3 border border-border-dark rounded-xl font-mono text-xl text-accent font-bold tracking-[0.2em]">
                 {patient.patient_id}
               </div>
            </div>

            {activeTab === 'records' && (
              <div className="animate-in fade-in">
                <h2 className="text-2xl font-syne font-bold mb-8">Clinical Timeline</h2>

                {records.length === 0 ? (
                  <div className="text-center py-24 bg-surface border border-border-dark rounded-3xl">
                    <Clock size={48} className="mx-auto text-text-muted opacity-50 mb-4" />
                    <p className="font-syne text-xl font-bold mb-2">No visits found</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {records.map(rec => (
                      <div key={rec.record_id} className="bg-surface2 border border-border-dark rounded-xl p-6 md:p-8 hover:border-accent/50 transition-colors">
                        <div className="flex justify-between items-center mb-6 border-b border-border-dark pb-4">
                           <span className="font-syne font-bold text-lg">{new Date(rec.created_at).toLocaleDateString('en-US', { dateStyle: 'full' })}</span>
                           <span className="bg-accent/10 text-accent border border-accent/20 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">Verified Note</span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {rec.clinical_notes && Object.entries(rec.clinical_notes).map(([k, v]) => (
                             <div key={k} className="bg-surface border border-border-dark p-4 rounded-lg">
                                <h4 className="text-[10px] font-bold uppercase tracking-widest text-text-muted mb-2">{k}</h4>
                                <p className="text-sm text-text-main">{v}</p>
                             </div>
                          ))}
                        </div>

                        {rec.prescription_image_url && (
                          <div className="mt-6 pt-6 border-t border-border-dark">
                            <h4 className="text-xs font-bold uppercase tracking-widest text-text-muted mb-4 flex items-center gap-2"><FileImage size={14} className="text-accent2" /> Prescription Slip</h4>
                            <a href={rec.prescription_image_url} target="_blank" rel="noreferrer" className="inline-block border border-border-dark rounded-lg overflow-hidden max-w-[200px] hover:opacity-80 transition-opacity">
                               <img src={rec.prescription_image_url} alt="RX" className="w-full h-auto" />
                            </a>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
            
            {activeTab === 'search' && <PatientSearchDoctors patientData={data} />}
            {activeTab === 'appointments' && <PatientAppointments patientData={data} />}
            
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-bg relative overflow-hidden items-center justify-center p-6">
      <button onClick={() => navigate('/')} className="absolute top-8 left-8 flex items-center gap-2 text-text-muted hover:text-accent font-semibold transition-colors">
         <ArrowLeft size={16} /> Back to Doctor Hub
      </button>

      {/* Abstract Background Elements */}
      <div className="absolute left-[-10%] bottom-[-10%] w-[600px] h-[600px] bg-accent2/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="w-full max-w-md bg-surface border border-border-dark p-8 md:p-10 rounded-2xl shadow-2xl relative z-10">
         <div className="w-12 h-12 bg-accent/10 border border-accent/20 rounded-xl flex items-center justify-center mb-6">
            <Lock className="text-accent" />
         </div>
         <h1 className="text-3xl font-syne font-bold mb-2">Patient Access</h1>
         <p className="text-text-muted text-sm mb-8">Enter your legal details and assigned 4-letter MedScribe ID to access your lifetime records.</p>
         
         {error && <div className="mb-6 bg-danger/10 text-danger text-sm font-medium p-4 rounded-xl border border-danger/30">{error}</div>}

         <form onSubmit={handleAccess} className="space-y-5">
           <div>
             <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-2">Full Legal Name</label>
             <input type="text" required value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full bg-surface2 border border-border-dark px-4 py-3 rounded-xl focus:outline-none focus:border-accent text-text-main" placeholder="John Doe" />
           </div>
           <div>
             <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-2">Date of Birth</label>
             <input type="date" required value={form.dob} onChange={e => setForm({...form, dob: e.target.value})} className="w-full bg-surface2 border border-border-dark px-4 py-3 rounded-xl focus:outline-none focus:border-accent text-text-main" />
           </div>
           <div>
             <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-2">4-Letter Patient ID</label>
             <input type="text" maxLength={6} required value={form.patient_id} onChange={e => setForm({...form, patient_id: e.target.value.toUpperCase()})} className="w-full bg-[#0a0e1a] border border-border-dark px-4 py-3 rounded-xl focus:outline-none focus:border-accent text-accent font-mono text-xl tracking-[0.2em] uppercase placeholder:opacity-30" placeholder="ABCD" />
           </div>

           <button disabled={loading} type="submit" className="w-full mt-4 bg-accent text-[#0a0e1a] font-bold py-4 rounded-xl shadow-lg hover:opacity-90 transition-opacity disabled:opacity-50">
             {loading ? 'Decrypting Vault...' : 'Access My Records →'}
           </button>
         </form>

         <div className="mt-6">
            <div className="relative">
               <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-border-dark"></div>
               </div>
               <div className="relative flex justify-center text-xs">
                  <span className="bg-surface px-2 text-text-muted">Or access with</span>
               </div>
            </div>

            <div className="mt-6 flex justify-center">
               {isDemoMode ? (
                  <button 
                     type="button" 
                     onClick={() => handleGoogleSuccess({ credential: 'eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0.eyJlbWFpbCI6InBhdGllbnRAbW9jay5jb20iLCJuYW1lIjoiSm9obiBNb2NrIn0.' })}
                     className="bg-white text-black font-semibold py-2 px-6 rounded-full flex items-center gap-2 border border-border-dark hover:bg-gray-100 transition-colors shadow-sm"
                  >
                     <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" className="w-5 h-5" />
                     Sign in with Google (Demo)
                  </button>
               ) : (
                  <GoogleLogin 
                     onSuccess={handleGoogleSuccess}
                     onError={() => setError("Google Login Failed")}
                     theme="filled_black"
                     shape="pill"
                  />
               )}
            </div>
         </div>
      </div>
    </div>
  );
}
