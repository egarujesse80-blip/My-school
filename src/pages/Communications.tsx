import React, { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { School, Student, Guardian } from '../types';
import { Mail, Printer } from 'lucide-react';

const generateHeaderHTML = (school: School | undefined) => {
  const align = school?.logoPosition || 'center';
  const customHeader = school?.documentHeader ? `<div style="white-space: pre-line; font-size: 11px; font-weight: bold; margin-bottom: 8px;">${school.documentHeader}</div>` : '';
  
  return `
    <div class="header" style="text-align: ${align}; margin-bottom: 20px;">
      ${customHeader}
      <div class="school-name">${school?.name || 'School Name'}</div>
      <div class="motto">${school?.motto || 'School Motto'}</div>
      <div class="address">${school?.address || 'School Address'}</div>
    </div>
  `;
};

const generateFooterHTML = (school: School | undefined) => {
  if (!school?.documentFooter) return '';
  return `<div style="margin-top: 30px; padding-top: 10px; border-top: 1px solid #ccc; font-size: 10px; color: #555; text-align: center; white-space: pre-line;">${school.documentFooter}</div>`;
};

export default function Communications() {
  const [selectedClass, setSelectedClass] = useState<number | 'all'>('all');
  const [subject, setSubject] = useState('Parent-Teacher Meeting Invitation');
  const [message, setMessage] = useState('Dear [Guardian Name],\n\nYou are cordially invited to attend a parent-teacher meeting regarding the academic progress of your child, [Student Name], currently in [Class].\n\nDate: ____________\nTime: ____________\nVenue: Main Hall\n\nWe look forward to seeing you there.\n\nBest regards,\nManagement');
  const [generating, setGenerating] = useState(false);

  const classes = useLiveQuery(() => db.classes.toArray()) || [];
  const school = useLiveQuery(() => db.school.toCollection().first());

  const students = useLiveQuery(
    () => {
      if (selectedClass === 'all') {
        return db.students.where('status').equals('Active').toArray();
      } else {
        return db.students.where({ classId: selectedClass as number, status: 'Active' }).toArray();
      }
    },
    [selectedClass]
  ) || [];

  const guardians = useLiveQuery(() => db.guardians.toArray()) || [];

  const handleGenerateLetters = async () => {
    if (students.length === 0) return;
    setGenerating(true);
    
    try {
      const today = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

      let printContent = `
        <html>
        <head>
          <title>Communication Letters</title>
          <style>
            body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 0; margin: 0; font-size: 12px; line-height: 1.5;}
            .letter-page { page-break-after: always; padding: 40px; box-sizing: border-box; min-height: 100vh;}
            .header { margin-bottom: 30px; border-bottom: 2px solid #1A2B4B; padding-bottom: 10px;}
            .school-name { font-size: 24px; font-weight: 900; text-transform: uppercase; font-family: 'Helvetica Neue', sans-serif;}
            .motto { font-style: italic; color: #666; font-size: 12px; margin-bottom: 5px;}
            .address { font-size: 11px; color: #444; }
            .ref-date { display: flex; justify-content: space-between; margin-bottom: 30px; font-weight: bold; }
            .subject { font-weight: bold; text-decoration: underline; margin-bottom: 20px; text-transform: uppercase; }
            .body-text { margin-bottom: 40px; white-space: pre-wrap;}
            .sign-off { margin-top: 50px; }
            .signature-line { border-bottom: 1px dotted #000; width: 200px; margin-top: 40px; margin-bottom: 5px;}
            @media print {
              .no-print { display: none !important; }
              @page { size: A4 portrait; margin: 0; }
              body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
              .letter-page { min-height: 297mm; }
            }
          </style>
        </head>
        <body>
      `;

      for (const student of students) {
        const guardian = guardians.find(g => g.id === student.guardianId);
        const currentClass = classes.find(c => c.id === student.classId);
        
        let personalizedMessage = message
          .replace(/\[Guardian Name\]/gi, guardian ? guardian.name : 'Parent/Guardian')
          .replace(/\[Student Name\]/gi, `${student.firstName} ${student.lastName}`)
          .replace(/\[Class\]/gi, currentClass ? currentClass.name : '');

        printContent += `
          <div class="letter-page">
            ${generateHeaderHTML(school)}
            
            <div class="ref-date">
              <div>Ref: COM/${new Date().getFullYear()}/${student.id}</div>
              <div>Date: ${today}</div>
            </div>
            
            <div class="subject">RE: ${subject}</div>
            
            <div class="body-text">${personalizedMessage}</div>
            
            <div class="sign-off">
              Yours faithfully,
              <div class="signature-line"></div>
              <strong>Head Teacher / Principal</strong><br>
              ${school?.name || 'School Name'}
            </div>
            ${generateFooterHTML(school)}
          </div>
        `;
      }

      printContent += `</body></html>`;

      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(printContent);
        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => {
          printWindow.print();
        }, 500);
      } else {
        alert("Pop-up blocked. Please allow pop-ups to generate PDF.");
      }
    } catch (error) {
      console.error(error);
      alert('Failed to generate letters.');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="p-6 h-full flex flex-col">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#1A2B4B] rounded-lg flex items-center justify-center text-white shadow-sm">
            <Mail size={20} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#1A2B4B]">Communications</h1>
            <p className="text-xs text-gray-500">Mail-merge customizable letters to parents</p>
          </div>
        </div>
        
        <button 
          onClick={handleGenerateLetters}
          disabled={generating || students.length === 0}
          className="px-4 py-2 bg-[#1A2B4B] text-white text-xs font-semibold rounded hover:bg-[#14213D] disabled:opacity-50 flex items-center gap-2 shadow-sm transition-colors"
        >
          <Printer size={14} />
          {generating ? 'Generating...' : `Generate ${students.length} Letters`}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 flex-1 min-h-0">
        <div className="md:col-span-1 bg-white rounded-lg border border-gray-200 shadow-sm p-4 overflow-y-auto">
          <h2 className="text-sm font-bold text-[#1A2B4B] mb-4">Target Audience</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-[10px] uppercase font-bold text-gray-500 mb-1">Select Class</label>
              <select 
                value={selectedClass} 
                onChange={(e) => setSelectedClass(e.target.value === 'all' ? 'all' : Number(e.target.value))}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="all">All Classes (${students.length} total students)</option>
                {classes.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            
            <div className="bg-blue-50 p-3 rounded border border-blue-100">
              <h3 className="text-xs font-bold text-blue-800 mb-1">Available Placeholders</h3>
              <ul className="text-[10px] text-blue-600 space-y-1 font-mono">
                <li>[Guardian Name]</li>
                <li>[Student Name]</li>
                <li>[Class]</li>
              </ul>
              <p className="text-[9px] text-blue-500 mt-2">These tags will be replaced with real data for each student.</p>
            </div>
          </div>
        </div>

        <div className="md:col-span-2 bg-white rounded-lg border border-gray-200 shadow-sm p-4 flex flex-col">
          <h2 className="text-sm font-bold text-[#1A2B4B] mb-4">Letter Template</h2>
          
          <div className="space-y-4 flex-1 flex flex-col">
            <div>
              <label className="block text-[10px] uppercase font-bold text-gray-500 mb-1">Letter Subject</label>
              <input 
                type="text" 
                value={subject}
                onChange={e => setSubject(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 font-bold"
                placeholder="e.g. FEE REMINDER FOR TERM 1"
              />
            </div>
            
            <div className="flex-1 flex flex-col">
              <label className="block text-[10px] uppercase font-bold text-gray-500 mb-1">Body Content</label>
              <textarea 
                value={message}
                onChange={e => setMessage(e.target.value)}
                className="flex-1 w-full p-4 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none font-sans"
                placeholder="Type your message here..."
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
