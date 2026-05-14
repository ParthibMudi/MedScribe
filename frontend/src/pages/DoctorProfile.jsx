import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { User, MapPin, Clock, Save, Building } from 'lucide-react';
import DashboardLayout from './DashboardLayout';

const API = "http://localhost:8001";

export default function DoctorProfile() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  
  const [form, setForm] = useState({
    specialization: '',
    clinic_name: '',
    location_address: '',
    location_lat: 0,
    location_lng: 0,
    availability_morning: false,
    availability_evening: false
  });

  const getAuthHeaders = () => {
    return { Authorization: `Bearer ${localStorage.getItem('medscribe_token')}` };
  };

  useEffect(() => {
    const fetchProfile = async () => {
      const doctorId = localStorage.getItem('medscribe_doctor_id');
      if (!doctorId) return;
      try {
        const res = await axios.get(`${API}/doctor/profile/${doctorId}`, { headers: getAuthHeaders() });
        setForm({
          specialization: res.data.specialization || '',
          clinic_name: res.data.clinic_name || '',
          location_address: res.data.location_address || '',
          location_lat: res.data.location_lat || 0,
          location_lng: res.data.location_lng || 0,
          availability_morning: res.data.availability_morning || false,
          availability_evening: res.data.availability_evening || false
        });
      } catch (err) {
        console.error("Failed to load profile", err);
      }
    };
    fetchProfile();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true); setMessage('');
    try {
      await axios.put(`${API}/doctor/profile`, form, { headers: getAuthHeaders() });
      setMessage('Profile updated successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setMessage('Failed to update profile.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="p-6 md:p-12 max-w-3xl mx-auto w-full">
        <h1 className="text-3xl font-syne font-bold text-text-main mb-2">My Practice Setup</h1>
        <p className="text-text-muted mb-10">Configure your specialization, clinic location, and availability for patients.</p>

        {message && (
           <div className={`p-4 mb-6 border rounded-xl text-sm font-medium ${message.includes('success') ? 'bg-accent/10 border-accent/30 text-accent' : 'bg-danger/10 border-danger/30 text-danger'}`}>
             {message}
           </div>
        )}

        <form onSubmit={handleSave} className="bg-surface2 border border-border-dark p-8 rounded-2xl shadow-xl space-y-6">
           <div>
              <label className="flex items-center gap-2 text-text-muted text-xs font-semibold mb-2 uppercase tracking-wider"><User size={14} /> Specialization</label>
              <input 
                type="text" 
                value={form.specialization} 
                onChange={e => setForm({...form, specialization: e.target.value})} 
                className="w-full bg-surface border border-border-dark rounded-xl px-4 py-3 text-text-main focus:outline-none focus:border-accent"
                placeholder="e.g. Cardiologist"
              />
           </div>

           <div>
              <label className="flex items-center gap-2 text-text-muted text-xs font-semibold mb-2 uppercase tracking-wider"><Building size={14} /> Clinic / Hospital Name</label>
              <input 
                type="text" 
                value={form.clinic_name} 
                onChange={e => setForm({...form, clinic_name: e.target.value})} 
                className="w-full bg-surface border border-border-dark rounded-xl px-4 py-3 text-text-main focus:outline-none focus:border-accent"
                placeholder="e.g. City General Hospital"
              />
           </div>

           <div>
              <label className="flex items-center gap-2 text-text-muted text-xs font-semibold mb-2 uppercase tracking-wider"><MapPin size={14} /> Location Address</label>
              <input 
                type="text" 
                value={form.location_address} 
                onChange={e => setForm({...form, location_address: e.target.value})} 
                className="w-full bg-surface border border-border-dark rounded-xl px-4 py-3 text-text-main focus:outline-none focus:border-accent"
                placeholder="e.g. 123 Health St, New York"
              />
           </div>

           <div className="pt-4 border-t border-border-dark">
              <label className="flex items-center gap-2 text-text-muted text-xs font-semibold mb-4 uppercase tracking-wider"><Clock size={14} /> Availability (Shifts)</label>
              <div className="flex gap-6">
                 <label className="flex items-center gap-3 cursor-pointer">
                    <input 
                       type="checkbox" 
                       checked={form.availability_morning} 
                       onChange={e => setForm({...form, availability_morning: e.target.checked})}
                       className="w-5 h-5 rounded border-border-dark text-accent focus:ring-accent"
                    />
                    <span className="text-sm font-medium">Morning Shift</span>
                 </label>
                 <label className="flex items-center gap-3 cursor-pointer">
                    <input 
                       type="checkbox" 
                       checked={form.availability_evening} 
                       onChange={e => setForm({...form, availability_evening: e.target.checked})}
                       className="w-5 h-5 rounded border-border-dark text-accent focus:ring-accent"
                    />
                    <span className="text-sm font-medium">Evening Shift</span>
                 </label>
              </div>
           </div>

           <div className="pt-6">
              <button disabled={loading} type="submit" className="w-full flex items-center justify-center gap-2 bg-accent text-[#0a0e1a] font-bold py-4 rounded-xl shadow-lg hover:opacity-90 disabled:opacity-50">
                 <Save size={18} /> {loading ? 'Saving...' : 'Save Profile Settings'}
              </button>
           </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
