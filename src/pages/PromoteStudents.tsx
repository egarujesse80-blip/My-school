import { useState, useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { useNavigate } from 'react-router-dom';
import { db } from '../db';
import { Student, Enrollment } from '../types';
import { ArrowRight, Save, History } from 'lucide-react';

export default function PromoteStudents() {
  const navigate = useNavigate();
  const [sourceClassId, setSourceClassId] = useState<number | ''>('');
  const [targetClassId, setTargetClassId] = useState<number | ''>('');
  const [academicYear, setAcademicYear] = useState<number>(new Date().getFullYear());
  const [saving, setSaving] = useState(false);
  const [selectedStudents, setSelectedStudents] = useState<Set<number>>(new Set());

  const classes = useLiveQuery(() => db.classes.toArray()) || [];
  
  const sourceStudents = useLiveQuery(
    () => sourceClassId ? db.students.where({ classId: sourceClassId, status: 'Active' }).toArray() : [],
    [sourceClassId]
  ) || [];

  // When source class changes, select all by default
  useEffect(() => {
    if (sourceStudents) {
      setSelectedStudents(new Set(sourceStudents.map(s => s.id!)));
    }
  }, [sourceStudents]);

  const handleToggleSelect = (studentId: number) => {
    const newSet = new Set(selectedStudents);
    if (newSet.has(studentId)) {
      newSet.delete(studentId);
    } else {
      newSet.add(studentId);
    }
    setSelectedStudents(newSet);
  };

  const handlePromote = async () => {
    if (!sourceClassId || !targetClassId || selectedStudents.size === 0) return;
    setSaving(true);
    try {
      const studentsToPromote = sourceStudents.filter(s => selectedStudents.has(s.id!));
      
      const enrollments: Enrollment[] = [];
      const updatedStudents: Student[] = [];

      for (const student of studentsToPromote) {
        // 1. Record current enrollment in history before changing
        enrollments.push({
          studentId: student.id!,
          classId: student.classId,
          year: academicYear
        });

        // 2. Update student to the new class
        updatedStudents.push({
          ...student,
          classId: Number(targetClassId)
        });
      }

      await db.transaction('rw', db.students, db.enrollments, async () => {
        await db.enrollments.bulkAdd(enrollments);
        await db.students.bulkPut(updatedStudents);
      });

      alert(`Successfully promoted ${studentsToPromote.length} students to the next class and archived their historical enrollment data!`);
      setSourceClassId('');
      setTargetClassId('');
    } catch (e) {
      console.error(e);
      alert('Promotion failed.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-4 flex items-center gap-3">
        <button type="button" onClick={() => navigate('/students')} className="text-gray-400 hover:text-gray-600">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
        </button>
        <div>
          <h1 className="text-xl font-bold text-[#1A2B4B]">Bulk Promote Students</h1>
          <p className="text-xs text-gray-500">Move an entire class to the next grade while preserving their enrollment history.</p>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4 mb-6">
        <div className="flex items-end gap-4">
          <div className="flex-1">
            <label className="block text-[10px] uppercase font-bold text-gray-500 mb-1">Source Class (Current)</label>
            <select 
              value={sourceClassId}
              onChange={e => setSourceClassId(Number(e.target.value))}
              className="w-full px-2 py-1.5 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="">Select...</option>
              {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          
          <div className="pb-2 text-gray-400">
            <ArrowRight size={20} />
          </div>

          <div className="flex-1">
            <label className="block text-[10px] uppercase font-bold text-gray-500 mb-1">Target Class (Next Grade)</label>
            <select 
              value={targetClassId}
              onChange={e => setTargetClassId(Number(e.target.value))}
              className="w-full px-2 py-1.5 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="">Select...</option>
              {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>

          <div className="flex-1">
            <label className="block text-[10px] uppercase font-bold text-gray-500 mb-1">Archive Academic Year</label>
            <input 
              type="number"
              value={academicYear}
              onChange={e => setAcademicYear(Number(e.target.value))}
              className="w-full px-2 py-1.5 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono"
            />
          </div>
        </div>
      </div>

      {sourceClassId && sourceStudents.length > 0 && (
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm flex flex-col h-[500px]">
          <div className="p-3 border-b border-gray-100 flex justify-between items-center bg-gray-50/50 rounded-t-lg shrink-0">
            <div className="text-xs font-bold text-[#1A2B4B]">
              Select Students to Promote ({selectedStudents.size} / {sourceStudents.length} selected)
            </div>
            <button 
              onClick={handlePromote}
              disabled={!targetClassId || selectedStudents.size === 0 || saving}
              className="px-4 py-1.5 bg-[#1A2B4B] text-white text-xs font-semibold rounded hover:bg-[#14213D] disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <History size={14} />
              {saving ? 'Processing...' : 'Confirm Promotion'}
            </button>
          </div>
          
          <div className="flex-1 overflow-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-white sticky top-0 shadow-sm z-10">
                <tr className="text-[10px] uppercase text-gray-500 border-b border-gray-200">
                  <th className="px-4 py-2 font-bold w-12 text-center">
                    <input 
                      type="checkbox" 
                      checked={selectedStudents.size === sourceStudents.length}
                      onChange={(e) => {
                        if (e.target.checked) setSelectedStudents(new Set(sourceStudents.map(s => s.id!)));
                        else setSelectedStudents(new Set());
                      }}
                      className="rounded border-gray-300 text-[#1A2B4B] focus:ring-[#1A2B4B]"
                    />
                  </th>
                  <th className="px-4 py-2 font-bold">Adm. No</th>
                  <th className="px-4 py-2 font-bold">Name</th>
                  <th className="px-4 py-2 font-bold">Gender</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {sourceStudents.map(student => (
                  <tr key={student.id} className="hover:bg-gray-50 cursor-pointer" onClick={() => handleToggleSelect(student.id!)}>
                    <td className="px-4 py-2 text-center">
                      <input 
                        type="checkbox"
                        checked={selectedStudents.has(student.id!)}
                        onChange={() => handleToggleSelect(student.id!)}
                        onClick={(e) => e.stopPropagation()}
                        className="rounded border-gray-300 text-[#1A2B4B] focus:ring-[#1A2B4B]"
                      />
                    </td>
                    <td className="px-4 py-2 text-gray-600 font-mono">{student.admissionNumber}</td>
                    <td className="px-4 py-2 font-bold text-[#1A2B4B] uppercase">{student.lastName}, {student.firstName}</td>
                    <td className="px-4 py-2 text-gray-600">{student.gender}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {sourceClassId && sourceStudents.length === 0 && (
        <div className="text-center text-gray-500 py-8 text-xs font-semibold bg-gray-50 rounded-lg border border-gray-200 border-dashed">
          No active students found in this class.
        </div>
      )}
    </div>
  );
}
