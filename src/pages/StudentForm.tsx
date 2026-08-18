import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { Student } from '../types';
import WebcamCapture from '../components/WebcamCapture';

export default function StudentForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = Boolean(id);
  
  const classes = useLiveQuery(() => db.classes.toArray()) || [];

  const [formData, setFormData] = useState<Partial<Student>>({
    firstName: '',
    lastName: '',
    gender: 'M',
    dob: '',
    admissionNumber: '',
    admissionDate: new Date().toISOString().split('T')[0],
    classId: undefined,
    status: 'Active',
    lin: ''
  });

  useEffect(() => {
    if (isEditing && id) {
      db.students.get(Number(id)).then(student => {
        if (student) setFormData(student);
      });
    }
  }, [id, isEditing]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.classId) {
      alert('Please select a class');
      return;
    }
    
    try {
      if (isEditing && id) {
        await db.students.update(Number(id), formData as Student);
      } else {
        await db.students.add(formData as Student);
      }
      navigate('/students');
    } catch (error) {
      console.error('Error saving student:', error);
      alert('Failed to save student.');
    }
  };

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <div className="mb-4 flex items-center gap-3">
        <button type="button" onClick={() => navigate(-1)} className="text-gray-400 hover:text-gray-600">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
        </button>
        <h1 className="text-xl font-bold text-[#1A2B4B]">
          {isEditing ? 'Edit Student' : 'New Student'}
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg border border-gray-200 shadow-sm p-4 space-y-4">
        
        <div className="flex flex-col md:flex-row gap-6">
          <div className="flex flex-col gap-2 shrink-0 border-r border-gray-100 pr-6 items-center">
            <label className="block text-[10px] uppercase font-bold text-gray-500 mb-1">Student Photo</label>
            <WebcamCapture 
              photo={formData.photo} 
              onCapture={(photoDataUrl) => setFormData({ ...formData, photo: photoDataUrl })}
              onClear={() => setFormData({ ...formData, photo: undefined })}
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4 flex-1">
            <div>
              <label className="block text-[10px] uppercase font-bold text-gray-500 mb-1">First Name</label>
              <input 
                type="text" required
                value={formData.firstName}
                onChange={e => setFormData({...formData, firstName: e.target.value})}
                className="w-full px-2 py-1.5 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
          <div>
            <label className="block text-[10px] uppercase font-bold text-gray-500 mb-1">Last Name</label>
            <input 
              type="text" required
              value={formData.lastName}
              onChange={e => setFormData({...formData, lastName: e.target.value})}
              className="w-full px-2 py-1.5 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
          
          <div>
            <label className="block text-[10px] uppercase font-bold text-gray-500 mb-1">Admission Number</label>
            <input 
              type="text" required
              value={formData.admissionNumber}
              onChange={e => setFormData({...formData, admissionNumber: e.target.value})}
              className="w-full px-2 py-1.5 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-[10px] uppercase font-bold text-gray-500 mb-1">Gender</label>
            <select 
              value={formData.gender}
              onChange={e => setFormData({...formData, gender: e.target.value as 'M' | 'F'})}
              className="w-full px-2 py-1.5 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="M">Male</option>
              <option value="F">Female</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] uppercase font-bold text-gray-500 mb-1">Date of Birth</label>
            <input 
              type="date" required
              value={formData.dob}
              onChange={e => setFormData({...formData, dob: e.target.value})}
              className="w-full px-2 py-1.5 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-[10px] uppercase font-bold text-gray-500 mb-1">Admission Date</label>
            <input 
              type="date" required
              value={formData.admissionDate}
              onChange={e => setFormData({...formData, admissionDate: e.target.value})}
              className="w-full px-2 py-1.5 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-[10px] uppercase font-bold text-gray-500 mb-1">Class</label>
            <select 
              required
              value={formData.classId || ''}
              onChange={e => setFormData({...formData, classId: Number(e.target.value)})}
              className="w-full px-2 py-1.5 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="">Select a class...</option>
              {classes.map(c => (
                <option key={c.id} value={c.id}>{c.name} ({c.level})</option>
              ))}
            </select>
          </div>
          <div className="col-span-2">
            <label className="block text-[10px] uppercase font-bold text-gray-500 mb-1">LIN / National ID (Optional)</label>
            <input 
              type="text"
              value={formData.lin}
              onChange={e => setFormData({...formData, lin: e.target.value})}
              className="w-full px-2 py-1.5 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
        </div>
        </div>

        <div className="pt-4 border-t border-gray-100 flex justify-end gap-2 mt-4">
          <button 
            type="button" 
            onClick={() => navigate('/students')}
            className="px-3 py-1.5 border border-gray-300 text-gray-700 text-xs font-semibold rounded hover:bg-gray-50"
          >
            Cancel
          </button>
          <button 
            type="submit"
            className="px-3 py-1.5 bg-[#1A2B4B] text-white text-xs font-semibold rounded hover:bg-[#14213D]"
          >
            Save Student
          </button>
        </div>
      </form>
    </div>
  );
}
