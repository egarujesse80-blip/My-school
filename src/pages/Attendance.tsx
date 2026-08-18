import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { Attendance } from '../types';
import { Save, CheckSquare } from 'lucide-react';

export default function AttendancePage() {
  const [selectedClass, setSelectedClass] = useState<number | ''>('');
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [saving, setSaving] = useState(false);
  
  const classes = useLiveQuery(() => db.classes.toArray()) || [];
  
  const students = useLiveQuery(
    () => selectedClass ? db.students.where({ classId: selectedClass, status: 'Active' }).toArray() : [],
    [selectedClass]
  ) || [];

  const attendanceRecords = useLiveQuery(
    () => selectedClass ? db.attendance.where({ classId: selectedClass, date: selectedDate }).toArray() : [],
    [selectedClass, selectedDate]
  ) || [];

  // Local state for edits before saving
  const [draftRecords, setDraftRecords] = useState<Record<number, Attendance['status']>>({});

  // When attendanceRecords update from DB, populate draft
  useState(() => {
    // Only initialized once, we will use a derived approach below instead
  });

  const getStatus = (studentId: number): Attendance['status'] => {
    if (draftRecords[studentId]) return draftRecords[studentId];
    const record = attendanceRecords.find(a => a.studentId === studentId);
    return record ? record.status : 'Present'; // Default to present
  };

  const handleStatusChange = (studentId: number, status: Attendance['status']) => {
    setDraftRecords(prev => ({
      ...prev,
      [studentId]: status
    }));
  };

  const handleSave = async () => {
    if (!selectedClass || students.length === 0) return;
    setSaving(true);
    
    try {
      const recordsToPut: Attendance[] = [];
      
      for (const student of students) {
        const existingRecord = attendanceRecords.find(a => a.studentId === student.id);
        const status = getStatus(student.id!);
        
        if (existingRecord) {
          recordsToPut.push({ ...existingRecord, status });
        } else {
          recordsToPut.push({
            studentId: student.id!,
            classId: selectedClass,
            date: selectedDate,
            status
          });
        }
      }
      
      await db.attendance.bulkPut(recordsToPut);
      setDraftRecords({});
      alert('Attendance saved successfully!');
    } catch (e) {
      console.error(e);
      alert('Failed to save attendance');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#1A2B4B] rounded-lg flex items-center justify-center text-white shadow-sm">
            <CheckSquare size={20} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#1A2B4B]">Daily Attendance</h1>
            <p className="text-xs text-gray-500">Log student presence for your class</p>
          </div>
        </div>
        <button 
          onClick={handleSave}
          disabled={!selectedClass || saving || students.length === 0}
          className="px-4 py-2 bg-[#1A2B4B] text-white text-xs font-semibold rounded hover:bg-[#14213D] disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center gap-2"
        >
          <Save size={14} />
          {saving ? 'Saving...' : 'Save Attendance'}
        </button>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4 mb-6">
        <div className="flex gap-4 max-w-lg">
          <div className="flex-1">
            <label className="block text-[10px] uppercase font-bold text-gray-500 mb-1">Date</label>
            <input 
              type="date" 
              value={selectedDate}
              onChange={e => setSelectedDate(e.target.value)}
              className="w-full px-2 py-1.5 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <div className="flex-1">
            <label className="block text-[10px] uppercase font-bold text-gray-500 mb-1">Class</label>
            <select 
              value={selectedClass}
              onChange={e => {
                setSelectedClass(Number(e.target.value));
                setDraftRecords({});
              }}
              className="w-full px-2 py-1.5 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="">Select Class...</option>
              {classes.map(c => (
                <option key={c.id} value={c.id}>{c.name} ({c.level})</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="bg-white border border-gray-200 shadow-sm rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-[10px] uppercase bg-gray-50 text-gray-500 font-bold border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 w-16">S/N</th>
                <th className="px-4 py-3">Student Name</th>
                <th className="px-4 py-3 w-32">Adm No</th>
                <th className="px-4 py-3 w-64">Status</th>
              </tr>
            </thead>
            <tbody>
              {students.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-gray-500 text-xs">
                    {selectedClass ? 'No active students found in this class.' : 'Select a class to load students.'}
                  </td>
                </tr>
              ) : (
                students.sort((a,b) => a.lastName.localeCompare(b.lastName)).map((student, idx) => {
                  const status = getStatus(student.id!);
                  return (
                    <tr key={student.id} className="border-b border-gray-100 hover:bg-gray-50/50">
                      <td className="px-4 py-2 text-xs font-medium text-gray-900">{idx + 1}</td>
                      <td className="px-4 py-2 text-xs font-bold text-[#1A2B4B] uppercase">{student.lastName}, {student.firstName}</td>
                      <td className="px-4 py-2 text-xs text-gray-500 font-mono">{student.admissionNumber}</td>
                      <td className="px-4 py-2">
                        <div className="flex bg-gray-100 rounded-md p-0.5 w-fit">
                          {['Present', 'Absent', 'Late', 'Excused'].map(opt => (
                            <button
                              key={opt}
                              onClick={() => handleStatusChange(student.id!, opt as Attendance['status'])}
                              className={`px-3 py-1 text-[10px] font-bold uppercase rounded ${status === opt ? (opt === 'Present' ? 'bg-green-100 text-green-700 shadow-sm' : opt === 'Absent' ? 'bg-red-100 text-red-700 shadow-sm' : opt === 'Late' ? 'bg-amber-100 text-amber-700 shadow-sm' : 'bg-blue-100 text-blue-700 shadow-sm') : 'text-gray-500 hover:bg-gray-200/50'}`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
