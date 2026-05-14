import React, { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { Mic, Square, UploadCloud, FileText, FileSignature, CheckCircle, ArrowLeft } from 'lucide-react';
import DashboardLayout from './DashboardLayout';

const API = "http://localhost:8001";

export default function RecordingPage() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { id } = useParams();
  
  if (!state || !state.patient) {
    return (
      <DashboardLayout>
        <div className="p-12 text-center text-text-muted">Invalid state.</div>
      </DashboardLayout>
    );
  }
  
  const { patient } = state;
  const doctorId = localStorage.getItem("medscribe_doctor_id");

  const [step, setStep] = useState(0); // 0=rec, 1=trans, 2=notes, 3=rx, 4=done
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [audioBlob, setAudioBlob] = useState(null);
  const [transcript, setTranscript] = useState("");
  const [notes, setNotes] = useState(null);
  const [rxFile, setRxFile] = useState(null);
  const [rxPreview, setRxPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  const mediaRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);

  useEffect(() => {
    if (recording) {
      timerRef.current = setInterval(() => setElapsed(e => e + 1), 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [recording]);

  const fmtTime = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  const startRec = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      chunksRef.current = [];
      mr.ondataavailable = e => chunksRef.current.push(e.data);
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        setAudioBlob(blob);
        stream.getTracks().forEach(t => t.stop());
      };
      mr.start();
      mediaRef.current = mr;
      setRecording(true);
      setElapsed(0);
    } catch (e) {
      setError("Microphone access denied: " + e.message);
    }
  };

  const stopRec = () => {
    mediaRef.current?.stop();
    setRecording(false);
  };

  const prescribeAndSave = async (skipRx = false) => {
    setLoading(true); setError(""); setStatus("Saving record...");
    try {
      const authHeader = { Authorization: `Bearer ${localStorage.getItem("medscribe_token")}` };
      
      let rxUrl = null;
      if (!skipRx && rxFile) {
        setStatus("Uploading prescription image...");
        const fd = new FormData();
        fd.append("file", rxFile);
        const res = await axios.post(`${API}/upload-prescription`, fd, { headers: { "Content-Type": "multipart/form-data" } });
        rxUrl = res.data.prescription_image_url;
      }

      let audioUrl = null;
      if (audioBlob) {
        setStatus("Uploading audio securely...");
        const fd = new FormData();
        fd.append("file", audioBlob, "recording.webm");
        const res = await axios.post(`${API}/upload-audio`, fd, { headers: { "Content-Type": "multipart/form-data" } });
        audioUrl = res.data.audio_url;
      }

      setStatus("Committing clinical record...");
      await axios.post(`${API}/save-record`, {
        patient_id: patient.patient_id,
        doctor_id: doctorId,
        transcript,
        clinical_notes: notes,
        prescription_image_url: rxUrl,
        audio_url: audioUrl,
      }, { headers: authHeader });

      setStep(4);
    } catch (e) {
      setError(e.response?.data?.detail || e.message);
    } finally {
      setLoading(false); setStatus("");
    }
  };

  const transcribe = async () => {
    if (!audioBlob) return;
    setLoading(true); setError(""); setStatus("Transcribing via Whisper/Groq...");
    try {
      const fd = new FormData();
      fd.append("file", audioBlob, "recording.webm");
      const res = await axios.post(`${API}/transcribe`, fd, { headers: { "Content-Type": "multipart/form-data" } });
      setTranscript(res.data.transcript);
      setStep(1);
    } catch(e) { setError(e.message); } finally { setLoading(false); setStatus(""); }
  };

  const generateNotes = async () => {
    setLoading(true); setError(""); setStatus("Generating SOAP via Medical AI...");
    try {
      const res = await axios.post(`${API}/generate-notes`, { transcript });
      setNotes(res.data.clinical_notes);
      setStep(2);
    } catch(e) { setError(e.message); } finally { setLoading(false); setStatus(""); }
  };

  return (
    <DashboardLayout>
      <div className="p-6 md:p-12 max-w-4xl mx-auto w-full">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-text-muted hover:text-text-main transition-colors mb-8">
          <ArrowLeft size={16} /> Back
        </button>

        <h1 className="text-3xl font-syne font-bold mb-2">Clinical Visit</h1>
        <p className="text-text-muted mb-8">Patient: {patient.name} (ID: {patient.patient_id})</p>

        {error && <div className="p-4 bg-danger/10 border border-danger/30 text-danger rounded-xl mb-6">{error}</div>}
        {status && <div className="p-4 bg-accent/10 border border-accent/20 text-accent rounded-xl mb-6 flex items-center gap-3"><div className="w-4 h-4 border-2 border-accent border-t-transparent rounded-full animate-spin" /> {status}</div>}

        {/* Workflow */}
        <div className="bg-surface2 border border-border-dark rounded-2xl p-8 shadow-xl">
          {step === 0 && (
            <div className="text-center py-12">
              <div className="mb-8 relative inline-flex justify-center items-center">
                 {recording && <div className="absolute inset-0 bg-danger/20 rounded-full animate-ping" style={{ transform: 'scale(2)' }} />}
                 <button 
                   onClick={recording ? stopRec : startRec}
                   className={`w-24 h-24 rounded-full flex items-center justify-center transition-all shadow-xl relative z-10 ${recording ? 'bg-danger text-white hover:bg-danger/80' : 'bg-surface border-2 border-border-dark text-accent hover:border-accent hover:bg-accent/10'}`}
                 >
                   {recording ? <Square fill="currentColor" size={32} /> : <Mic size={36} />}
                 </button>
              </div>
              <div className="text-5xl font-mono text-text-main font-light mb-8">{fmtTime(elapsed)}</div>
              
              {!recording && audioBlob && (
                <div className="flex gap-4 justify-center">
                  <button onClick={() => { setAudioBlob(null); setElapsed(0); }} className="px-6 py-3 rounded-xl border border-border-dark text-text-muted hover:text-danger hover:border-danger transition-colors">Discard</button>
                  <button onClick={transcribe} disabled={loading} className="px-6 py-3 rounded-xl bg-accent text-[#0a0e1a] font-bold shadow-lg hover:opacity-90 disabled:opacity-50">Transcribe Audio →</button>
                </div>
              )}
            </div>
          )}

          {step === 1 && (
            <div>
              <h3 className="font-syne font-bold text-xl mb-4 flex items-center gap-2 border-b border-border-dark pb-4"><FileText className="text-accent2" /> Transcript</h3>
              <textarea 
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                className="w-full h-48 bg-surface border border-border-dark rounded-xl p-4 text-text-muted font-mono text-sm focus:outline-none focus:border-accent transition-colors"
              />
              <div className="flex justify-end mt-4">
                <button onClick={generateNotes} disabled={loading} className="px-6 py-3 rounded-xl bg-accent text-[#0a0e1a] font-bold shadow-lg">Generate SOAP Notes →</button>
              </div>
            </div>
          )}

          {step === 2 && notes && (
            <div>
              <h3 className="font-syne font-bold text-xl mb-6 flex items-center gap-2 border-b border-border-dark pb-4"><FileText className="text-accent" /> Generated SOAP Notes</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                {Object.entries(notes).map(([k, v]) => (
                  <div key={k} className="bg-surface border border-border-dark p-5 rounded-xl">
                    <h4 className="text-xs font-bold uppercase tracking-widest text-accent mb-2">{k}</h4>
                    <p className="text-text-muted text-sm leading-relaxed">{v}</p>
                  </div>
                ))}
              </div>
              <div className="flex justify-end">
                <button onClick={() => setStep(3)} className="px-6 py-3 rounded-xl bg-accent2 text-white font-bold shadow-lg">Next: Prescription →</button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="text-center py-8">
              <h3 className="font-syne font-bold text-xl mb-6 flex justify-center items-center gap-2"><FileSignature className="text-accent3" /> Attach Prescription</h3>
              
              {rxPreview ? (
                <div className="mb-8 text-center mx-auto max-w-sm">
                  <img src={rxPreview} alt="rx" className="w-full h-auto rounded-xl border border-border-dark mb-4" />
                  <button onClick={() => { setRxFile(null); setRxPreview(null); }} className="text-sm text-text-muted hover:text-danger">Remove Image</button>
                </div>
              ) : (
                <label className="block w-full max-w-md mx-auto border-2 border-dashed border-border-dark hover:border-accent hover:bg-accent/5 transition-colors p-12 rounded-2xl cursor-pointer mb-8">
                  <UploadCloud size={48} className="text-text-muted hover:text-accent mx-auto mb-4" />
                  <span className="text-text-muted font-medium block">Click to upload Rx slip</span>
                  <input type="file" className="hidden" accept="image/*" onChange={(e) => {
                    const file = e.target.files[0];
                    if (file) {
                      setRxFile(file);
                      const r = new FileReader();
                      r.onload = ev => setRxPreview(ev.target.result);
                      r.readAsDataURL(file);
                    }
                  }} />
                </label>
              )}

              <div className="flex gap-4 justify-center">
                <button onClick={() => prescribeAndSave(true)} disabled={loading} className="px-6 py-3 rounded-xl bg-surface border border-border-dark text-text-main font-bold hover:bg-surface2">Skip & Save</button>
                <button onClick={() => prescribeAndSave(false)} disabled={loading || !rxFile} className="px-6 py-3 rounded-xl bg-accent text-[#0a0e1a] font-bold shadow-lg disabled:opacity-50 disabled:cursor-not-allowed">Save Full Record →</button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="text-center py-12">
              <CheckCircle size={64} className="text-accent mx-auto mb-6" />
              <h2 className="text-2xl font-syne font-bold mb-2">Record Saved Successfully</h2>
              <p className="text-text-muted mb-8">The visit securely appended to Patient {patient.patient_id}.</p>
              <button 
                onClick={() => navigate(`/history/${patient.patient_id}`, { state: { patient } })}
                className="px-6 py-3 rounded-xl bg-surface border border-accent text-accent font-bold hover:bg-accent/10 transition-colors"
              >
                View Patient History
              </button>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
