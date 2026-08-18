import React, { useState, useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, setupSchoolLevel } from '../db';
import { School } from '../types';
import { Save, Building2, Download, Database, FileText } from 'lucide-react';

export default function Settings() {
  const school = useLiveQuery(() => db.school.toCollection().first());
  
  const [formData, setFormData] = useState<Partial<School>>({
    name: '',
    motto: '',
    address: '',
    level: 'Both',
    documentHeader: '',
    documentFooter: '',
    logoPosition: 'left'
  });

  useEffect(() => {
    if (school) {
      setFormData(school);
    }
  }, [school]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (school && school.id) {
        await db.school.update(school.id, formData as School);
      } else {
        await db.school.add(formData as School);
      }
      
      // Generate default classes and subjects based on level
      if (formData.level) {
        await setupSchoolLevel(formData.level);
      }
      
      alert('School settings saved! Classes and subjects have been updated according to the selected level.');
    } catch (error) {
      console.error('Failed to save settings:', error);
      alert('Failed to save settings.');
    }
  };

  const handleExportData = async () => {
    try {
      const exportData = {
        school: await db.school.toArray(),
        terms: await db.terms.toArray(),
        classes: await db.classes.toArray(),
        subjects: await db.subjects.toArray(),
        students: await db.students.toArray(),
        guardians: await db.guardians.toArray(),
        marks: await db.marks.toArray(),
        feeLedger: await db.feeLedger.toArray(),
        attendance: await db.attendance.toArray(),
        enrollments: await db.enrollments.toArray(),
      };

      const dataStr = JSON.stringify(exportData, null, 2);
      const blob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      
      const a = document.createElement('a');
      a.href = url;
      a.download = `edusync_backup_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to export data:', error);
      alert('Failed to export database backup.');
    }
  };

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <div className="mb-6 flex items-center gap-3">
        <div className="w-10 h-10 bg-[#1A2B4B] rounded-lg flex items-center justify-center text-white shadow-sm">
          <Building2 size={20} />
        </div>
        <div>
          <h1 className="text-xl font-bold text-[#1A2B4B]">School Setup</h1>
          <p className="text-xs text-gray-500">Configure your institution's core details</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg border border-gray-200 shadow-sm p-6 space-y-6">
        <div className="space-y-4">
          {formData.schoolId && (
            <div>
              <label className="block text-[10px] uppercase font-bold text-gray-500 mb-1">School Join ID (Share with Teachers)</label>
              <div className="flex gap-2">
                <input 
                  type="text" readOnly
                  value={formData.schoolId}
                  className="w-48 px-3 py-2 text-sm border border-gray-300 rounded bg-gray-50 text-gray-600 font-mono font-bold"
                />
              </div>
            </div>
          )}
          <div>
            <label className="block text-[10px] uppercase font-bold text-gray-500 mb-1">School Name</label>
            <input 
              type="text" required
              value={formData.name || ''}
              onChange={e => setFormData({...formData, name: e.target.value})}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
              placeholder="e.g. Victoria Schools"
            />
          </div>
          <div>
            <label className="block text-[10px] uppercase font-bold text-gray-500 mb-1">School Motto</label>
            <input 
              type="text" required
              value={formData.motto || ''}
              onChange={e => setFormData({...formData, motto: e.target.value})}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
              placeholder="e.g. Strive for Excellence"
            />
          </div>
          <div>
            <label className="block text-[10px] uppercase font-bold text-gray-500 mb-1">Physical Address</label>
            <textarea 
              required rows={3}
              value={formData.address || ''}
              onChange={e => setFormData({...formData, address: e.target.value})}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
              placeholder="e.g. Plot 45, Kampala Road"
            />
          </div>
          <div>
            <label className="block text-[10px] uppercase font-bold text-gray-500 mb-1">School Level Setup</label>
            <select 
              value={formData.level || 'Both'}
              onChange={e => setFormData({...formData, level: e.target.value as 'Primary' | 'Secondary' | 'Both'})}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="Primary">Primary Only (P.1 - P.7)</option>
              <option value="Secondary">Secondary Only (O-Level & A-Level)</option>
              <option value="Both">Both (Primary & Secondary)</option>
            </select>
            <p className="text-[10px] text-gray-500 mt-1">Saving will automatically seed the corresponding compulsory and elective subjects and classes.</p>
          </div>
        </div>

        <div className="pt-6 mt-6 border-t border-gray-100">
          <div className="flex items-center gap-2 mb-4">
            <FileText size={16} className="text-[#1A2B4B]" />
            <h2 className="text-sm font-bold text-[#1A2B4B]">Document Templates</h2>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-[10px] uppercase font-bold text-gray-500 mb-1">Logo Position</label>
              <select 
                value={formData.logoPosition || 'left'}
                onChange={e => setFormData({...formData, logoPosition: e.target.value as 'left' | 'center' | 'right'})}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="left">Left Aligned</option>
                <option value="center">Centered</option>
                <option value="right">Right Aligned</option>
              </select>
            </div>
            
            <div>
              <label className="block text-[10px] uppercase font-bold text-gray-500 mb-1">Custom Document Header (Optional)</label>
              <textarea 
                rows={3}
                value={formData.documentHeader || ''}
                onChange={e => setFormData({...formData, documentHeader: e.target.value})}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono text-xs"
                placeholder={`e.g. \nMINISTRY OF EDUCATION AND SPORTS\nDISTRICT EDUCATION OFFICE`}
              />
              <p className="text-[10px] text-gray-500 mt-1">This text will appear above the school name on official documents.</p>
            </div>
            
            <div>
              <label className="block text-[10px] uppercase font-bold text-gray-500 mb-1">Custom Document Footer (Optional)</label>
              <textarea 
                rows={2}
                value={formData.documentFooter || ''}
                onChange={e => setFormData({...formData, documentFooter: e.target.value})}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono text-xs"
                placeholder="e.g. Note: This document is invalid without a valid school seal."
              />
              <p className="text-[10px] text-gray-500 mt-1">This text will appear at the very bottom of generated PDF documents.</p>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-gray-100 flex justify-end">
          <button 
            type="submit"
            className="px-4 py-2 bg-[#1A2B4B] text-white text-xs font-semibold rounded hover:bg-[#14213D] flex items-center gap-2"
          >
            <Save size={14} />
            Save Configuration
          </button>
        </div>
      </form>

      <div className="mt-8 bg-white rounded-lg border border-gray-200 shadow-sm p-6">
        <div className="flex items-center gap-2 mb-4">
          <Database size={16} className="text-[#1A2B4B]" />
          <h2 className="text-sm font-bold text-[#1A2B4B]">Data Management</h2>
        </div>
        <div className="flex items-center justify-between p-4 bg-gray-50 border border-gray-200 rounded-lg">
          <div>
            <h3 className="text-xs font-bold text-gray-800">Export Database Backup</h3>
            <p className="text-[10px] text-gray-500 mt-1">Download a full JSON backup of all school data, students, and academic records.</p>
          </div>
          <button 
            onClick={handleExportData}
            className="px-4 py-2 bg-white border border-gray-300 text-[#1A2B4B] text-xs font-semibold rounded hover:bg-gray-50 flex items-center gap-2 transition-colors"
          >
            <Download size={14} />
            Download Backup
          </button>
        </div>
      </div>
    </div>
  );
}
