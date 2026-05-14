import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Activity, Users, LogOut, Clock } from 'lucide-react';

export default function DashboardLayout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const path = location.pathname;

  const handleLogout = () => {
    localStorage.removeItem("medscribe_token");
    localStorage.removeItem("medscribe_doctor_id");
    navigate("/");
  };

  return (
    <div className="flex bg-bg min-h-screen text-text-main flex-col md:flex-row">
      {/* ── SIDEBAR ── */}
      <div className="w-full md:w-64 flex-shrink-0 bg-surface border-b md:border-b-0 md:border-r border-border-dark flex flex-col p-6 sticky top-0 z-50 md:h-screen">
        <div className="flex items-center gap-3 mb-8 pb-6 border-b border-border-dark">
          <div className="w-8 h-8 rounded bg-accent/20 flex items-center justify-center border border-accent/20">
             <Activity size={18} className="text-accent" />
          </div>
          <span className="font-syne font-bold text-lg">Med<span className="text-accent">Scribe</span></span>
        </div>

        <div className="flex md:flex-col gap-2 overflow-x-auto md:overflow-visible pb-2 mb-auto shrink-0 scrollbar-hide">
          <button 
            onClick={() => navigate("/dashboard")}
            className={`flex items-center gap-3 p-3 rounded-xl transition-all whitespace-nowrap ${path === '/dashboard' || path === '/dashboard/' ? 'bg-accent/10 border border-accent/20 text-accent' : 'text-text-muted hover:bg-surface2 hover:text-text-main'} `}
          >
            <Users size={18} /> <span className="font-medium text-sm">Patient Search</span>
          </button>
          
          <button 
            onClick={() => navigate("/appointments")}
            className={`flex items-center gap-3 p-3 rounded-xl transition-all whitespace-nowrap ${path === '/appointments' ? 'bg-accent/10 border border-accent/20 text-accent' : 'text-text-muted hover:bg-surface2 hover:text-text-main'} `}
          >
            <Clock size={18} /> <span className="font-medium text-sm">Appointments</span>
          </button>

          <button 
            onClick={() => navigate("/profile")}
            className={`flex items-center gap-3 p-3 rounded-xl transition-all whitespace-nowrap ${path === '/profile' ? 'bg-accent/10 border border-accent/20 text-accent' : 'text-text-muted hover:bg-surface2 hover:text-text-main'} `}
          >
            <Activity size={18} /> <span className="font-medium text-sm">My Practice</span>
          </button>
        </div>

        <div className="hidden md:block mt-auto pt-6 border-t border-border-dark">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 p-3 rounded-xl text-text-muted border border-border-dark hover:border-danger hover:text-danger transition-all text-sm font-medium"
          >
            <LogOut size={16} /> Sign Out
          </button>
        </div>
      </div>

      {/* ── MAIN CONTENT ── */}
      <div className="flex-1 overflow-y-auto">
        {children}
      </div>
    </div>
  );
}
