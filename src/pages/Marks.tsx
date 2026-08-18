import { useState, useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { Mark } from '../types';

export default function Marks() {
  const [selectedClass, setSelectedClass] = useState<number | ''>('');
  const [selectedSubject, setSelectedSubject] = useState<number | ''>('');
  const [selectedTerm, setSelectedTerm] = useState<number | ''>('');
  const [assessmentType, setAssessmentType] = useState<'BOT' | 'MOT' | 'EOT'>('EOT');

  const classes = useLiveQuery(() => db.classes.toArray()) || [];
  const subjects = useLiveQuery(() => db.subjects.toArray()) || [];
  const terms = useLiveQuery(() => db.terms.toArray()) || [];
  
  const currentClass = classes.find(c => c.id === selectedClass);
  const classLevel = currentClass?.level;

  // Filter subjects based on selected class level
  const filteredSubjects = subjects.filter(s => s.level === classLevel);

  const students = useLiveQuery(
    () => selectedClass ? db.students.where({ classId: selectedClass, status: 'Active' }).toArray() : [],
    [selectedClass]
  ) || [];

  const existingMarks = useLiveQuery(
    () => {
      if (!selectedSubject || !selectedTerm) return [];
      return db.marks.where({ subjectId: selectedSubject, termId: selectedTerm, assessmentType }).toArray();
    },
    [selectedSubject, selectedTerm, assessmentType]
  ) || [];

  const [marksState, setMarksState] = useState<Record<number, string>>({});

  useEffect(() => {
    const newState: Record<number, string> = {};
    existingMarks.forEach(m => {
      newState[m.studentId] = m.score.toString();
    });
    setMarksState(newState);
  }, [existingMarks]);

  const handleMarkChange = (studentId: number, value: string) => {
    // Only allow numbers or empty string
    if (value === '' || /^\d+$/.test(value)) {
      if (Number(value) <= 100) {
        setMarksState(prev => ({ ...prev, [studentId]: value }));
      }
    }
  };

  const handleSave = async () => {
    if (!selectedClass || !selectedSubject || !selectedTerm) return;

    try {
      const marksToSave: Mark[] = [];
      const marksToDelete: number[] = [];

      for (const student of students) {
        const studentId = student.id!;
        const scoreStr = marksState[studentId];
        const existingMark = existingMarks.find(m => m.studentId === studentId);

        if (scoreStr !== undefined && scoreStr !== '') {
          const score = Number(scoreStr);
          if (existingMark) {
            if (existingMark.score !== score) {
               await db.marks.update(existingMark.id!, { score });
            }
          } else {
            marksToSave.push({
              studentId,
              subjectId: selectedSubject,
              termId: selectedTerm,
              assessmentType,
              score
            });
          }
        } else if (existingMark) {
          marksToDelete.push(existingMark.id!);
        }
      }

      if (marksToSave.length > 0) {
        await db.marks.bulkAdd(marksToSave);
      }
      if (marksToDelete.length > 0) {
        await db.marks.bulkDelete(marksToDelete);
      }

      alert('Marks saved successfully!');
    } catch (error) {
      console.error('Error saving marks:', error);
      alert('Failed to save marks.');
    }
  };

  return (
    <div className="p-6 flex flex-col h-[calc(100vh-3.5rem)]">
      <h1 className="text-xl font-bold text-[#1A2B4B] mb-4 shrink-0">Marks Entry</h1>

      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4 mb-4 shrink-0">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-[10px] uppercase font-bold text-gray-500 mb-1">Term</label>
            <select 
              value={selectedTerm}
              onChange={e => setSelectedTerm(Number(e.target.value))}
              className="w-full px-2 py-1.5 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="">Select Term...</option>
              {terms.map(t => (
                <option key={t.id} value={t.id}>Term {t.termNumber} {t.year}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[10px] uppercase font-bold text-gray-500 mb-1">Class</label>
            <select 
              value={selectedClass}
              onChange={e => setSelectedClass(Number(e.target.value))}
              className="w-full px-2 py-1.5 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="">Select Class...</option>
              {classes.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[10px] uppercase font-bold text-gray-500 mb-1">Subject</label>
            <select 
              value={selectedSubject}
              onChange={e => setSelectedSubject(Number(e.target.value))}
              className="w-full px-2 py-1.5 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
              disabled={!selectedClass}
            >
              <option value="">Select Subject...</option>
              {filteredSubjects.map(s => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[10px] uppercase font-bold text-gray-500 mb-1">Assessment</label>
            <select 
              value={assessmentType}
              onChange={e => setAssessmentType(e.target.value as any)}
              className="w-full px-2 py-1.5 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="BOT">Beginning of Term (BOT)</option>
              <option value="MOT">Middle of Term (MOT)</option>
              <option value="EOT">End of Term (EOT)</option>
            </select>
          </div>
        </div>
      </div>

      {selectedClass && selectedSubject && selectedTerm && (
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm flex flex-col flex-1 min-h-0">
          <div className="p-3 border-b border-gray-100 flex justify-between items-center bg-gray-50/50 rounded-t-lg shrink-0">
            <h2 className="text-sm font-bold text-[#1A2B4B]">
              {currentClass?.name} - {filteredSubjects.find(s => s.id === selectedSubject)?.name} ({assessmentType})
            </h2>
            <button 
              onClick={handleSave}
              className="px-3 py-1.5 bg-[#1A2B4B] text-white text-xs font-semibold rounded hover:bg-[#14213D] transition-colors"
            >
              Save Marks
            </button>
          </div>
          <div className="flex-1 overflow-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-white sticky top-0 shadow-sm z-10">
                <tr className="text-[10px] uppercase text-gray-500 border-b border-gray-200">
                  <th className="px-4 py-3 font-bold w-32">Adm No.</th>
                  <th className="px-4 py-3 font-bold">Student Name</th>
                  <th className="px-4 py-3 font-bold w-48">Score % (Auto-converted to /3.0)</th>
                </tr>
              </thead>
              <tbody className="text-xs divide-y divide-gray-100">
                {students.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-4 py-8 text-center text-gray-500">
                      No active students found in this class.
                    </td>
                  </tr>
                ) : (
                  students.map(student => (
                    <tr key={student.id} className="hover:bg-blue-50/50">
                      <td className="px-4 py-2 text-gray-600 font-mono">{student.admissionNumber}</td>
                      <td className="px-4 py-2 font-semibold text-[#1A2B4B]">
                        {student.firstName} {student.lastName}
                      </td>
                      <td className="px-4 py-2">
                        <input 
                          type="text"
                          value={marksState[student.id!] || ''}
                          onChange={(e) => handleMarkChange(student.id!, e.target.value)}
                          className="w-16 px-2 py-1 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 text-right"
                          placeholder="--"
                        />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
