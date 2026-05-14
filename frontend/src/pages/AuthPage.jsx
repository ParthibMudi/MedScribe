import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Activity, Stethoscope, FileText, ArrowRight } from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';

const API = "http://localhost:8001";
const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";
const isDemoMode = !clientId || clientId.includes("dummy");

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // Form State
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      if (isLogin) {
        const res = await axios.post(`${API}/login`, { username, password });
        localStorage.setItem("medscribe_token", res.data.token);
        localStorage.setItem("medscribe_doctor_id", res.data.doctor_id);
        navigate("/dashboard");
      } else {
        const res = await axios.post(`${API}/signup`, { name, username, password });
        localStorage.setItem("medscribe_token", res.data.token);
        localStorage.setItem("medscribe_doctor_id", res.data.doctor_id);
        navigate("/dashboard");
      }
    } catch (err) {
      setError(err.response?.data?.detail || "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setLoading(true);
    setError('');
    try {
      const res = await axios.post(`${API}/auth/google/doctor`, {
        credential: credentialResponse.credential
      });
      localStorage.setItem("medscribe_token", res.data.token);
      localStorage.setItem("medscribe_doctor_id", res.data.doctor_id);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.detail || "Google authentication failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-bg overflow-hidden relative">
      {/* ── Background Blobs ── */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-accent opacity-10 rounded-full blur-[100px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-accent2 opacity-10 rounded-full blur-[120px]" />

      {/* ── Left Hero Slider (Desktop Only) ── */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-surface border-r border-border-dark flex-col items-center justify-center p-12 z-10 overflow-hidden">
        <motion.div 
          key={isLogin ? 'login-hero' : 'signup-hero'}
          initial={{ opacity: 0, x: isLogin ? -50 : 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, type: "spring", bounce: 0.4 }}
          className="max-w-md w-full"
        >
          {isLogin ? (
            <>
              <div className="w-20 h-20 bg-accent/20 rounded-2xl flex items-center justify-center mb-8 border border-accent/20">
                <Stethoscope size={40} className="text-accent" />
              </div>
              <h1 className="text-4xl font-syne font-bold text-text-main mb-6 leading-tight">
                Welcome back to <br /><span className="text-accent">MedScribe AI</span>
              </h1>
              <p className="text-text-muted text-lg mb-8 leading-relaxed">
                Log in to seamlessly record audio encounters, instantly generate structured SOAP notes, and securely attach handwritten prescriptions to lifetime patient IDs.
              </p>
              
              <div className="space-y-4">
                <div className="flex items-center gap-4 bg-surface2 p-4 rounded-xl border border-border-dark">
                  <Activity className="text-accent" />
                  <span className="text-text-main font-medium">Over 50,000 notes generated</span>
                </div>
                <div className="flex items-center gap-4 bg-surface2 p-4 rounded-xl border border-border-dark">
                  <FileText className="text-accent2" />
                  <span className="text-text-main font-medium">HIPAA compliant AES encryption</span>
                </div>
              </div>
            </>
          ) : (
             <>
              <div className="w-20 h-20 bg-accent2/20 rounded-2xl flex items-center justify-center mb-8 border border-accent2/20">
                <Activity size={40} className="text-accent2" />
              </div>
              <h1 className="text-4xl font-syne font-bold text-text-main mb-6 leading-tight">
                Join the Future of <br /><span className="text-accent2">Clinical Workflows</span>
              </h1>
              <p className="text-text-muted text-lg mb-8 leading-relaxed">
                Free yourself from tedious documentation. Our AI pipeline converts spontaneous conversations directly into structured clinical intelligence.
              </p>
              
              <div className="grid grid-cols-2 gap-4">
                 <div className="bg-surface2 p-6 rounded-2xl border border-border-dark text-center">
                    <h3 className="text-accent text-3xl font-bold font-syne mb-2">99%</h3>
                    <p className="text-text-muted text-sm">Transcription Accuracy</p>
                 </div>
                 <div className="bg-surface2 p-6 rounded-2xl border border-border-dark text-center">
                    <h3 className="text-accent2 text-3xl font-bold font-syne mb-2">3x</h3>
                    <p className="text-text-muted text-sm">Faster Charting</p>
                 </div>
              </div>
             </>
          )}
        </motion.div>
      </div>

      {/* ── Right Auth Form ── */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 z-10">
        <motion.div 
          layout
          className="bg-surface w-full max-w-md p-8 md:p-10 rounded-2xl shadow-2xl border border-border-dark relative overflow-hidden"
        >
          {/* Decorative glow inside card */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-accent/10 rounded-full blur-[50px] -mr-16 -mt-16" />
          
          <div className="flex items-center gap-3 mb-10 relative z-10">
            <div className="w-10 h-10 bg-accent rounded-lg flex items-center justify-center shadow-lg">
              <Activity size={24} className="text-[#0a0e1a]" />
            </div>
            <span className="font-syne font-bold text-text-main text-2xl tracking-wide">MedScribe</span>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={isLogin ? 'login' : 'signup'}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="relative z-10"
            >
              <h2 className="text-2xl font-bold text-text-main mb-2">
                {isLogin ? "Doctor Login" : "Create Account"}
              </h2>
              <p className="text-text-muted mb-8 text-sm">
                {isLogin ? "Enter your credentials to access your dashboard." : "Set up your developer account to begin recording."}
              </p>

              {error && (
                <div className="mb-6 p-4 bg-danger/10 border border-danger/30 rounded-lg text-danger text-sm font-medium">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                {!isLogin && (
                  <div>
                    <label className="block text-text-muted text-xs font-semibold mb-2 uppercase tracking-wider">Full Name *</label>
                    <input 
                      type="text" 
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-surface2 border border-border-dark rounded-xl px-4 py-3 text-text-main focus:outline-none focus:border-accent transition-colors"
                      placeholder="Dr. Rajesh Kumar"
                    />
                  </div>
                )}
                
                <div>
                  <label className="block text-text-muted text-xs font-semibold mb-2 uppercase tracking-wider">Username *</label>
                  <input 
                    type="text" 
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full bg-surface2 border border-border-dark rounded-xl px-4 py-3 text-text-main focus:outline-none focus:border-accent transition-colors"
                    placeholder="doctor"
                  />
                </div>

                <div>
                  <label className="block text-text-muted text-xs font-semibold mb-2 uppercase tracking-wider">Password *</label>
                  <input 
                    type="password" 
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-surface2 border border-border-dark rounded-xl px-4 py-3 text-text-main focus:outline-none focus:border-accent transition-colors"
                    placeholder="••••••••"
                  />
                </div>

                <div className="pt-2">
                  <button 
                    disabled={loading}
                    type="submit" 
                    className="w-full bg-accent hover:bg-accent/90 text-[#0a0e1a] font-bold py-3.5 px-4 rounded-xl flex justify-center items-center gap-2 transition-all shadow-[0_0_20px_rgba(0,212,170,0.3)] disabled:opacity-70"
                  >
                    {loading ? (
                      <span className="inline-block w-5 h-5 border-2 border-[#0a0e1a] border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        {isLogin ? "Sign In to Dashboard" : "Create Account"}
                        <ArrowRight size={18} />
                      </>
                    )}
                  </button>
                </div>
              </form>

              <div className="mt-6">
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-border-dark"></div>
                  </div>
                  <div className="relative flex justify-center text-xs">
                    <span className="bg-surface px-2 text-text-muted">Or continue with</span>
                  </div>
                </div>

                <div className="mt-6 flex justify-center">
                  {isDemoMode ? (
                    <button 
                      type="button" 
                      onClick={() => handleGoogleSuccess({ credential: 'eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0.eyJlbWFpbCI6ICJkZW1vLmRvY3RvckBtb2NrLmNvbSIsICJuYW1lIjogIkRyLiBEZW1vIE1vY2sifQ.' })}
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

              <div className="mt-8 text-center border-t border-border-dark pt-6">
                <p className="text-text-muted text-sm">
                  {isLogin ? "Don't have an account?" : "Already have an account?"}
                  <button 
                    type="button"
                    onClick={() => {
                        setIsLogin(!isLogin);
                        setError('');
                    }}
                    className="ml-2 font-semibold text-accent hover:underline focus:outline-none"
                  >
                    {isLogin ? "Sign up" : "Log in"}
                  </button>
                </p>
                <div className="mt-4 pt-4">
                  <button 
                     type="button"
                     onClick={() => navigate('/patient-portal')}
                     className="text-xs text-text-muted hover:text-accent transition-colors"
                  >
                     I'm a Patient (Access Portal) →
                  </button>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
