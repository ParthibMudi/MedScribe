import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, Clock, FileText, FileImage, Download } from 'lucide-react';
import DashboardLayout from './DashboardLayout';

const API = "http://localhost:8001";

export default function HistoryPage() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { id } = useParams();
  
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const patient = state?.patient;

  useEffect(() => {
    if (!id) return;
    const fetchHistory = async () => {
      try {
        const authHeader = { Authorization: `Bearer ${localStorage.getItem("medscribe_token")}` };
        const res = await axios.get(`${API}/patient-records/${id}`, { headers: authHeader });
        setRecords(res.data.records);
      } catch (e) {
        setError("Failed to fetch history");
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, [id]);

  if (!patient) {
    return (
      <DashboardLayout>
        <div className="p-12 text-center text-text-muted">Invalid patient context. Navigate from Patient Search.</div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="p-6 md:p-12 max-w-4xl mx-auto w-full">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-text-muted hover:text-text-main transition-colors mb-8">
          <ArrowLeft size={16} /> Back
        </button>

        <h1 className="text-3xl font-syne font-bold mb-2">Lifetime Medical History</h1>
        <p className="text-text-muted mb-8">Comprehensive longitudinal record for {patient.name} (ID: {patient.patient_id})</p>

        {loading ? (
           <div className="flex justify-center p-12">
              <div className="w-8 h-8 border-4 border-surface2 border-t-accent rounded-full animate-spin" />
           </div>
        ) : error ? (
           <div className="p-4 bg-danger/10 text-danger rounded-xl border border-danger/30">{error}</div>
        ) : records.length === 0 ? (
           <div className="text-center py-24 bg-surface2 border border-border-dark rounded-3xl">
              <Clock size={48} className="mx-auto text-text-muted opacity-50 mb-4" />
              <p className="text-text-main font-syne text-xl font-bold mb-2">No visits found</p>
              <p className="text-text-muted">This patient has no recorded clinical history.</p>
           </div>
        ) : (
          <div className="relative border-l-2 border-border-dark ml-4 md:ml-6 space-y-12 pb-12">
            {records.map((rec, i) => (
              <div key={rec.record_id} className="relative pl-8 md:pl-12">
                 {/* Timeline Node */}
                 <div className="absolute left-[-9px] top-1 w-4 h-4 rounded-full bg-accent ring-4 ring-bg" />
                 
                 <div className="font-mono text-sm text-text-muted mb-4 uppercase tracking-widest flex items-center gap-3">
                   {new Date(rec.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                   {rec.prescription_image_url && <span className="bg-accent2/20 text-accent2 px-2 py-0.5 rounded text-xs font-sans font-bold flex items-center gap-1"><FileImage size={10} /> Rx Attached</span>}
                 </div>

                 <div className="bg-surface border border-border-dark rounded-2xl overflow-hidden shadow-lg transition-all hover:border-accent2">
                    {/* SOAP Grid */}
                    <div className="p-6 md:p-8">
                       <h4 className="font-syne font-bold text-lg mb-6 flex items-center gap-2"><FileText className="text-accent" /> Clinical Note</h4>
                       {rec.clinical_notes && (
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                           {Object.entries(rec.clinical_notes).map(([k, v]) => (
                             <div key={k} className="bg-bg rounded-xl border border-border-dark p-4">
                               <h5 className="text-[10px] font-bold uppercase text-accent tracking-widest mb-2">{k}</h5>
                               <p className="text-text-muted text-sm">{v}</p>
                             </div>
                           ))}
                         </div>
                       )}

                       {/* Accordion for transcript */}
                       {rec.transcript && (
                         <details className="mt-6 group border border-border-dark rounded-xl">
                            <summary className="p-4 bg-surface2 font-semibold text-sm text-text-main cursor-pointer hover:text-accent transition-colors marker:text-accent">
                               View Automated Transcript
                            </summary>
                            <div className="p-4 bg-bg text-text-muted font-mono text-xs border-t border-border-dark leading-relaxed">
                               {rec.transcript}
                            </div>
                         </details>
                       )}
                    </div>

                    {/* Prescription Section */}
                    {rec.prescription_image_url && (
                      <div className="border-t border-border-dark bg-surface2 p-6 md:p-8">
                         <h4 className="font-syne font-bold text-lg mb-4 flex items-center gap-2"><FileImage className="text-accent3" /> Dispensed Prescription</h4>
                         <a href={rec.prescription_image_url} target="_blank" rel="noreferrer" className="block w-full max-w-sm rounded-xl overflow-hidden border border-border-dark relative group">
                            <img src={rec.prescription_image_url} alt="Prescription" className="w-full h-auto object-cover group-hover:scale-105 transition-transform duration-500" />
                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                               <span className="bg-white text-black px-4 py-2 rounded-full font-bold text-xs flex items-center gap-2"><Download size={14} /> View Full</span>
                            </div>
                         </a>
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
