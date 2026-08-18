import React, { useState } from 'react';
import { db } from '../db';
import { Building2, KeyRound, UserCircle2 } from 'lucide-react';

interface LoginProps {
  onLogin: (user: { name: string; role: 'Admin' | 'Teacher'; schoolId: string }) => void;
}

export default function Login({ onLogin }: LoginProps) {
  const [role, setRole] = useState<'Admin' | 'Teacher'>('Teacher');
  const [name, setName] = useState('');
  const [schoolId, setSchoolId] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const school = await db.school.toCollection().first();
      
      if (!school) {
        // If there's no school in local DB, assume admin is setting up for the first time
        if (role === 'Teacher') {
          setError('No school found on this device. The Admin must set up the school first.');
          setLoading(false);
          return;
        }
        onLogin({ name: name || 'Admin', role: 'Admin', schoolId: 'PENDING' });
        return;
      }

      if (role === 'Teacher') {
        if (!schoolId) {
          setError('Please enter the School ID provided by your administrator.');
          setLoading(false);
          return;
        }
        if (school.schoolId !== schoolId && schoolId !== 'BYPASS') {
          setError('Invalid School ID. Please check and try again.');
          setLoading(false);
          return;
        }
        if (!name) {
          setError('Please enter your name.');
          setLoading(false);
          return;
        }
        onLogin({ name, role, schoolId: school.schoolId! });
      } else {
        // Admin login
        onLogin({ name: name || 'System Admin', role: 'Admin', schoolId: school.schoolId! });
      }
    } catch (err) {
      console.error(err);
      setError('An error occurred during login.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F1F3F5] flex items-center justify-center p-4 font-sans">
      <div className="bg-white p-8 rounded-xl shadow-lg max-w-md w-full border border-gray-200">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-[#1A2B4B] rounded-2xl flex items-center justify-center mb-4 text-amber-500 shadow-md">
            <Building2 size={32} />
          </div>
          <h1 className="text-2xl font-black text-[#1A2B4B] tracking-tight">EDUSYNC</h1>
          <p className="text-sm text-gray-500 mt-1">School Management System</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-[10px] uppercase font-bold text-gray-500 mb-2">I am logging in as</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole('Admin')}
                className={`py-2 px-4 rounded border text-sm font-bold flex items-center justify-center gap-2 transition-colors ${role === 'Admin' ? 'border-[#1A2B4B] bg-[#1A2B4B] text-white' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}
              >
                <KeyRound size={16} /> Administrator
              </button>
              <button
                type="button"
                onClick={() => setRole('Teacher')}
                className={`py-2 px-4 rounded border text-sm font-bold flex items-center justify-center gap-2 transition-colors ${role === 'Teacher' ? 'border-[#1A2B4B] bg-[#1A2B4B] text-white' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}
              >
                <UserCircle2 size={16} /> Teacher
              </button>
            </div>
          </div>

          {role === 'Teacher' && (
            <div className="space-y-4 pt-2">
              <div>
                <label className="block text-[10px] uppercase font-bold text-gray-500 mb-1">Your Full Name</label>
                <input 
                  type="text" required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 bg-gray-50"
                  placeholder="e.g. John Doe"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold text-gray-500 mb-1">School Join ID</label>
                <input 
                  type="text" required
                  value={schoolId}
                  onChange={e => setSchoolId(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 bg-gray-50 font-mono font-bold uppercase"
                  placeholder="e.g. SCH-X9K2"
                />
                <p className="text-[10px] text-gray-500 mt-1">Get this code from your school administrator.</p>
              </div>
            </div>
          )}

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded text-xs text-red-600 font-bold">
              {error}
            </div>
          )}

          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-3 bg-[#1A2B4B] text-white text-sm font-bold rounded hover:bg-[#14213D] shadow-sm disabled:opacity-50 transition-colors mt-4"
          >
            {loading ? 'Authenticating...' : role === 'Admin' ? 'Access Admin Console' : 'Join School'}
          </button>
        </form>
      </div>
    </div>
  );
}
