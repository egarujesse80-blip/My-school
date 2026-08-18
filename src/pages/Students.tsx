import { Routes, Route, useNavigate, Link } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { Plus, Search, ArrowRightLeft, Edit, Trash2 } from 'lucide-react';
import { db } from '../db';

function StudentList() {
  const navigate = useNavigate();
  const students = useLiveQuery(() => db.students.toArray()) || [];
  const classes = useLiveQuery(() => db.classes.toArray()) || [];

  const getClassLevel = (id: number) => classes.find(c => c.id === id)?.name || 'Unknown';

  const handleDelete = async (id: number) => {
    if (confirm('Are you sure you want to delete this student? This action cannot be undone.')) {
      await db.students.delete(id);
    }
  };

  return (
    <div className="p-6 flex flex-col h-[calc(100vh-3.5rem)]">
      <div className="flex justify-between items-center mb-4 shrink-0">
        <h1 className="text-xl font-bold text-[#1A2B4B]">Student Directory</h1>
        <div className="flex gap-2">
          <Link 
            to="/students/promote"
            className="px-3 py-1.5 border border-[#1A2B4B] text-[#1A2B4B] text-xs font-semibold rounded flex items-center gap-2 hover:bg-gray-50 transition-colors"
          >
            <ArrowRightLeft size={14} />
            Bulk Promote
          </Link>
          <button 
            onClick={() => navigate('/students/new')}
            className="px-3 py-1.5 bg-[#1A2B4B] text-white text-xs font-semibold rounded flex items-center gap-2 hover:bg-[#14213D] transition-colors"
          >
            <Plus size={14} />
            New Student
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 shadow-sm flex flex-col flex-1 min-h-0">
        <div className="p-3 border-b border-gray-100 flex items-center bg-gray-50/50 rounded-t-lg shrink-0">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
            <input 
              type="text" 
              placeholder="Search students by name or admission number..." 
              className="w-full pl-8 pr-3 py-1.5 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>
        
        <div className="flex-1 overflow-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-white sticky top-0 shadow-sm z-10">
              <tr className="text-[10px] uppercase text-gray-500 border-b border-gray-200">
                <th className="px-4 py-3 font-bold">Adm. No</th>
                <th className="px-4 py-3 font-bold">Name</th>
                <th className="px-4 py-3 font-bold">Class</th>
                <th className="px-4 py-3 font-bold">Gender</th>
                <th className="px-4 py-3 font-bold">Status</th>
                <th className="px-4 py-3 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="text-xs divide-y divide-gray-100">
              {students.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                    No students found. Click "New Student" to add one.
                  </td>
                </tr>
              ) : (
                students.map(student => (
                  <tr key={student.id} className="hover:bg-blue-50/50">
                    <td className="px-4 py-2 text-gray-600 font-mono">{student.admissionNumber}</td>
                    <td className="px-4 py-2 font-semibold text-[#1A2B4B]">{student.firstName} {student.lastName}</td>
                    <td className="px-4 py-2 text-gray-600">{getClassLevel(student.classId)}</td>
                    <td className="px-4 py-2 text-gray-600">{student.gender}</td>
                    <td className="px-4 py-2">
                      <span className={`px-1.5 py-0.5 rounded font-bold ${student.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                        {student.status}
                      </span>
                    </td>
                    <td className="px-4 py-2 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => navigate(`/students/${student.id}/edit`)}
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"
                          title="Edit Student"
                        >
                          <Edit size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(student.id!)}
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                          title="Delete Student"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

import StudentForm from './StudentForm';
import PromoteStudents from './PromoteStudents';

export default function Students() {
  return (
    <Routes>
      <Route path="/" element={<StudentList />} />
      <Route path="/new" element={<StudentForm />} />
      <Route path="/promote" element={<PromoteStudents />} />
      <Route path="/:id/edit" element={<StudentForm />} />
    </Routes>
  );
}
