import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Search, UserPlus, ArrowRight, User } from 'lucide-react';
import DashboardLayout from './DashboardLayout';

const API = "http://localhost:8001";

export default function Dashboard() {
  const navigate = useNavigate();
  const [mode, setMode] = useState("new"); // "new" | "returning"
  const [form, setForm] = useState({ name: "", dob: "", patient_id: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!form.name || !form.dob) { setError("Name and DOB are required"); return; }
    if (mode === "returning" && !form.patient_id) { setError("Patient ID required"); return; }
    
    setLoading(true); 
    setError("");

    try {
      const res = await axios.post(`${API}/get-or-create-patient`, {
        name: form.name.trim(),
        dob: form.dob,
        patient_id: mode === "returning" ? form.patient_id.trim() : undefined,
      });

      const patientId = res.data.patient.patient_id;
      // Pass the patient object in route state
      navigate(`/patient/${patientId}`, { state: { patient: res.data.patient, status: res.data.status } });
    } catch (e) {
      setError(e.response?.data?.detail || "Failed to find patient");
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="p-6 md:p-12 max-w-4xl mx-auto w-full">
        <h1 className="text-3xl font-syne font-bold text-text-main mb-2">Patient Search</h1>
        <p className="text-text-muted mb-10">Look up an existing patient ID or auto-generate a new one.</p>

        <div className="bg-surface2 border border-border-dark shadow-xl rounded-2xl overflow-hidden">
          <div className="flex border-b border-border-dark">
            <button 
              className={`flex-1 flex justify-center items-center gap-2 py-4 font-semibold text-sm transition-all ${mode === 'new' ? 'bg-accent/10 text-accent border-b-2 border-accent' : 'text-text-muted hover:bg-surface'}`}
              onClick={() => setMode('new')}
            >
              <UserPlus size={16} /> First Visit (New ID)
            </button>
            <button 
              className={`flex-1 flex justify-center items-center gap-2 py-4 font-semibold text-sm transition-all ${mode === 'returning' ? 'bg-accent2/10 text-accent2 border-b-2 border-accent2' : 'text-text-muted hover:bg-surface'}`}
              onClick={() => setMode('returning')}
            >
              <Search size={16} /> Returning Patient
            </button>
          </div>

          <form onSubmit={handleSearch} className="p-6 md:p-10 space-y-6">
            {error && (
               <div className="p-4 bg-danger/10 border border-danger/30 rounded-xl text-danger text-sm font-medium">
                 {error}
               </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-text-muted text-xs font-semibold mb-2 uppercase tracking-wider">Full Legal Name *</label>
                <input 
                  type="text" 
                  autoFocus
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full bg-surface border border-border-dark rounded-xl px-4 py-3 text-text-main focus:outline-none focus:border-accent transition-colors"
                  placeholder="e.g. John Doe"
                />
              </div>
              <div>
                <label className="block text-text-muted text-xs font-semibold mb-2 uppercase tracking-wider">Date of Birth *</label>
                <input 
                  type="date"
                  required 
                  value={form.dob}
                  onChange={(e) => setForm({ ...form, dob: e.target.value })}
                  className="w-full bg-surface border border-border-dark rounded-xl px-4 py-3 text-text-main focus:outline-none focus:border-accent transition-colors"
                />
              </div>
            </div>

            {mode === "returning" && (
              <div>
                <label className="block text-text-muted text-xs font-semibold mb-2 uppercase tracking-wider">Patient 4-Letter ID *</label>
                <input 
                  type="text" 
                  maxLength={6}
                  required
                  style={{ textTransform: 'uppercase' }}
                  value={form.patient_id}
                  onChange={(e) => setForm({ ...form, patient_id: e.target.value.toUpperCase() })}
                  className="w-full bg-surface border border-border-dark rounded-xl px-4 py-3 text-text-main focus:outline-none focus:border-accent transition-colors font-mono tracking-widest text-lg"
                  placeholder="ABCD"
                />
                <p className="text-xs text-text-muted mt-2">Check the patient's card for the exact ID assigned on their first visit.</p>
              </div>
            )}

            <div className="pt-4 border-t border-border-dark flex justify-end">
              <button 
                disabled={loading}
                type="submit" 
                className={`py-3 px-8 rounded-xl font-bold flex items-center gap-2 transition-all shadow-lg hover:opacity-90 disabled:opacity-50 ${mode === 'new' ? 'bg-accent text-[#0a0e1a]' : 'bg-accent2 text-white'}`}
              >
                {loading ? "Searching..." : mode === 'new' ? "Create & Continue" : "Find Records"}
                {!loading && <ArrowRight size={18} />}
              </button>
            </div>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}
