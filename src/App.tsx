/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Users, GraduationCap, FileText, Settings, LayoutDashboard, CreditCard, CheckSquare, Mail, LogOut } from 'lucide-react';
import { seedDatabase } from './db';

import Dashboard from './pages/Dashboard';
import Students from './pages/Students';
import Marks from './pages/Marks';
import Reports from './pages/Reports';
import Fees from './pages/Fees';
import SettingsPage from './pages/Settings';
import AttendancePage from './pages/Attendance';
import Communications from './pages/Communications';
import Login from './pages/Login';

interface UserSession {
  name: string;
  role: 'Admin' | 'Teacher';
  schoolId: string;
}

function Sidebar({ user, onLogout }: { user: UserSession, onLogout: () => void }) {
  const location = useLocation();
  
  return (
    <aside className="w-56 bg-[#1A2B4B] text-white flex flex-col h-screen shrink-0">
      <div className="p-4 border-b border-[#2C3E5D] bg-[#14213D]">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-amber-500 rounded flex items-center justify-center font-bold text-white"><GraduationCap size={18} /></div>
          <span className="font-bold text-sm tracking-tight">EDUSYNC</span>
        </div>
      </div>
      <nav className="flex-1 py-2 overflow-y-auto">
        <div className="px-4 py-2 text-[10px] uppercase tracking-widest text-[#7E8D9F] font-bold">Management</div>
        <Link to="/" className={`flex items-center gap-3 px-4 py-2.5 text-sm ${location.pathname === '/' ? 'bg-[#2C3E5D] border-l-4 border-amber-500' : 'text-[#AAB4C1] hover:bg-[#2C3E5D] border-l-4 border-transparent'}`}>
          <LayoutDashboard size={16} /> Dashboard
        </Link>
        <Link to="/students" className={`flex items-center gap-3 px-4 py-2.5 text-sm ${location.pathname.startsWith('/students') ? 'bg-[#2C3E5D] border-l-4 border-amber-500' : 'text-[#AAB4C1] hover:bg-[#2C3E5D] border-l-4 border-transparent'}`}>
          <Users size={16} /> Students
        </Link>

        <div className="px-4 py-4 text-[10px] uppercase tracking-widest text-[#7E8D9F] font-bold">Academics</div>
        <Link to="/attendance" className={`flex items-center gap-3 px-4 py-2.5 text-sm ${location.pathname.startsWith('/attendance') ? 'bg-[#2C3E5D] border-l-4 border-amber-500' : 'text-[#AAB4C1] hover:bg-[#2C3E5D] border-l-4 border-transparent'}`}>
          <CheckSquare size={16} /> Daily Attendance
        </Link>
        <Link to="/marks" className={`flex items-center gap-3 px-4 py-2.5 text-sm ${location.pathname.startsWith('/marks') ? 'bg-[#2C3E5D] border-l-4 border-amber-500' : 'text-[#AAB4C1] hover:bg-[#2C3E5D] border-l-4 border-transparent'}`}>
          <GraduationCap size={16} /> Marks Entry
        </Link>
        <Link to="/reports" className={`flex items-center gap-3 px-4 py-2.5 text-sm ${location.pathname.startsWith('/reports') ? 'bg-[#2C3E5D] border-l-4 border-amber-500' : 'text-[#AAB4C1] hover:bg-[#2C3E5D] border-l-4 border-transparent'}`}>
          <FileText size={16} /> Report Cards
        </Link>
        
        <div className="px-4 py-4 text-[10px] uppercase tracking-widest text-[#7E8D9F] font-bold">Communications</div>
        <Link to="/communications" className={`flex items-center gap-3 px-4 py-2.5 text-sm ${location.pathname.startsWith('/communications') ? 'bg-[#2C3E5D] border-l-4 border-amber-500' : 'text-[#AAB4C1] hover:bg-[#2C3E5D] border-l-4 border-transparent'}`}>
          <Mail size={16} /> Communications
        </Link>

        <div className="px-4 py-4 text-[10px] uppercase tracking-widest text-[#7E8D9F] font-bold">Accounting</div>
        <Link to="/fees" className={`flex items-center gap-3 px-4 py-2.5 text-sm ${location.pathname.startsWith('/fees') ? 'bg-[#2C3E5D] border-l-4 border-amber-500' : 'text-[#AAB4C1] hover:bg-[#2C3E5D] border-l-4 border-transparent'}`}>
          <CreditCard size={16} /> Fee Ledger
        </Link>
        {user.role === 'Admin' && (
          <>
            <div className="px-4 py-4 text-[10px] uppercase tracking-widest text-[#7E8D9F] font-bold">System</div>
            <Link to="/settings" className={`flex items-center gap-3 px-4 py-2.5 text-sm ${location.pathname.startsWith('/settings') ? 'bg-[#2C3E5D] border-l-4 border-amber-500' : 'text-[#AAB4C1] hover:bg-[#2C3E5D] border-l-4 border-transparent'}`}>
              <Settings size={16} /> Configuration
            </Link>
          </>
        )}
      </nav>
      <div className="p-4 bg-[#14213D] flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-xs font-bold text-white uppercase">{user.name.charAt(0)}</div>
          <div className="text-xs">
            <div className="font-bold">{user.name}</div>
            <div className="text-[10px] opacity-60">{user.role}</div>
          </div>
        </div>
        <button onClick={onLogout} className="text-[#7E8D9F] hover:text-white transition-colors" title="Logout">
          <LogOut size={16} />
        </button>
      </div>
    </aside>
  );
}

export default function App() {
  const [user, setUser] = useState<UserSession | null>(() => {
    const saved = localStorage.getItem('eduSyncSession');
    return saved ? JSON.parse(saved) : null;
  });

  useEffect(() => {
    seedDatabase().catch(console.error);
  }, []);

  const handleLogin = (session: UserSession) => {
    localStorage.setItem('eduSyncSession', JSON.stringify(session));
    setUser(session);
  };

  const handleLogout = () => {
    localStorage.removeItem('eduSyncSession');
    setUser(null);
  };

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <BrowserRouter>
      <div className="flex h-screen w-full overflow-hidden font-sans bg-[#F1F3F5] text-[#212529]">
        <Sidebar user={user} onLogout={handleLogout} />
        <main className="flex-1 flex flex-col h-screen overflow-hidden">
          <header className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-6 shrink-0">
            <div className="flex items-center gap-4">
              <h1 className="text-lg font-bold text-[#1A2B4B]">EduSync Dashboard</h1>
              <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-[11px] font-bold uppercase">Term 1, 2026</span>
            </div>
          </header>
          <section className="flex-1 overflow-auto">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/students/*" element={<Students />} />
              <Route path="/attendance/*" element={<AttendancePage />} />
              <Route path="/marks/*" element={<Marks />} />
              <Route path="/reports/*" element={<Reports />} />
              <Route path="/communications" element={<Communications />} />
              <Route path="/fees/*" element={<Fees />} />
              {user.role === 'Admin' && <Route path="/settings" element={<SettingsPage />} />}
            </Routes>
          </section>
        </main>
      </div>
    </BrowserRouter>
  );
}
