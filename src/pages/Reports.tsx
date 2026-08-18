import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { School } from '../types';
import { FileText, Printer, Table as TableIcon, Mail, ClipboardList } from 'lucide-react';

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

// New Curriculum Grading (NLSC)
const getGrade = (score: number, level: string) => {
  // Convert standard percentage (out of 100) to a score out of 3.0 for New Curriculum
  const convertedScore = ((score / 100) * 3).toFixed(1);
  const numScore = parseFloat(convertedScore);

  if (numScore >= 2.5) return { grade: convertedScore, remark: 'Outstanding', points: 1 };
  if (numScore >= 1.5) return { grade: convertedScore, remark: 'Moderate', points: 2 };
  return { grade: convertedScore, remark: 'Basic', points: 3 };
};

export default function Reports() {
  const [selectedClass, setSelectedClass] = useState<number | ''>('');
  const [selectedTerm, setSelectedTerm] = useState<number | ''>('');
  
  const classes = useLiveQuery(() => db.classes.toArray()) || [];
  const terms = useLiveQuery(() => db.terms.toArray()) || [];
  const school = useLiveQuery(() => db.school.toCollection().first());
  
  const currentClass = classes.find(c => c.id === selectedClass);
  const currentTerm = terms.find(t => t.id === selectedTerm);

  const students = useLiveQuery(
    () => selectedClass ? db.students.where({ classId: selectedClass, status: 'Active' }).toArray() : [],
    [selectedClass]
  ) || [];

  const [generating, setGenerating] = useState(false);

  const handlePrintReports = async () => {
    if (!selectedClass || !selectedTerm || students.length === 0) return;
    
    setGenerating(true);
    
    try {
      const allSubjects = await db.subjects.where({ level: currentClass!.level }).toArray();
      const allMarks = await db.marks.where({ termId: selectedTerm }).toArray();

      let printContent = `
        <html>
        <head>
          <title>Batch Report Cards - ${currentClass?.name}</title>
          <style>
            @page { size: A4 portrait; margin: 0; }
            body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; margin: 0; background: #fff; color: #222; }
            .report-card { page-break-after: always; width: 210mm; min-height: 297mm; padding: 20mm; box-sizing: border-box; position: relative; }
            .header { text-align: center; margin-bottom: 25px; padding-bottom: 15px; border-bottom: 2px solid #1A2B4B; }
            .school-name { font-size: 26px; font-weight: 800; color: #1A2B4B; text-transform: uppercase; letter-spacing: 1px; }
            .motto { font-style: italic; color: #555; font-size: 13px; margin: 5px 0; }
            .address { font-size: 12px; color: #444; }
            .report-title { font-size: 16px; font-weight: bold; text-align: center; margin: 20px 0; background: #f0f4f8; padding: 8px; border: 1px solid #d0dbe5; border-radius: 4px; text-transform: uppercase; letter-spacing: 1px;}
            
            .student-info { display: flex; justify-content: space-between; margin-bottom: 20px; font-size: 12px; border: 1px solid #ccc; padding: 10px; border-radius: 4px; }
            .student-info > div { flex: 1; }
            .info-label { color: #666; display: inline-block; width: 60px; text-transform: uppercase; font-size: 10px; font-weight: bold; }
            
            table { width: 100%; border-collapse: collapse; margin-bottom: 25px; font-size: 12px; }
            th, td { border: 1px solid #cbd5e1; padding: 8px 10px; text-align: left; }
            th { background-color: #f1f5f9; color: #334155; text-transform: uppercase; font-size: 10px; font-weight: bold; letter-spacing: 0.5px; }
            td.num { text-align: right; font-family: monospace; font-size: 13px; }
            td.grade { text-align: center; font-weight: bold; }
            
            .summary { border: 1px solid #1A2B4B; padding: 15px; margin-bottom: 30px; border-radius: 4px; background: #f8fafc; font-size: 13px; }
            .summary-grid { display: flex; justify-content: space-between; }
            .summary-item { text-align: center; }
            .summary-val { font-size: 18px; font-weight: bold; color: #1A2B4B; margin-top: 5px; }
            
            .footer { position: absolute; bottom: 20mm; left: 20mm; right: 20mm; display: flex; justify-content: space-between; }
            .sign-box { border-top: 1px solid #000; width: 40%; text-align: center; padding-top: 5px; font-size: 11px; font-weight: bold; text-transform: uppercase;}
            
            @media print {
              html, body { width: 210mm; height: 297mm; }
              .no-print { display: none !important; }
            }
          </style>
        </head>
        <body>
      `;

      for (const student of students) {
        const studentMarks = allMarks.filter(m => m.studentId === student.id);
        
        let totalScore = 0;
        let totalPoints = 0;
        let subjectsTaken = 0;

        let tableRows = '';
        allSubjects.forEach(subject => {
          const botMark = studentMarks.find(m => m.subjectId === subject.id && m.assessmentType === 'BOT')?.score || '-';
          const motMark = studentMarks.find(m => m.subjectId === subject.id && m.assessmentType === 'MOT')?.score || '-';
          const eotMark = studentMarks.find(m => m.subjectId === subject.id && m.assessmentType === 'EOT');
          
          if (eotMark) {
            const { grade, remark, points } = getGrade(eotMark.score, currentClass!.level);
            totalScore += parseFloat(grade);
            totalPoints += points;
            subjectsTaken++;

            tableRows += `
              <tr>
                <td>${subject.name}</td>
                <td class="num font-bold">${grade}</td>
                <td class="grade">${remark}</td>
              </tr>
            `;
          }
        });

        const average = subjectsTaken > 0 ? (totalScore / subjectsTaken).toFixed(2) : '0.00';

        printContent += `
          <div class="report-card">
            ${generateHeaderHTML(school)}
            
            <div class="report-title">TERMLY REPORT CARD</div>
            
            <div class="student-info">
              <div>
                <span class="info-label">Name:</span> <strong>${student.firstName} ${student.lastName}</strong><br>
                <span class="info-label">Adm No:</span> ${student.admissionNumber}
              </div>
              <div style="text-align: right;">
                <span class="info-label">Class:</span> <strong>${currentClass?.name}</strong><br>
                <span class="info-label">Term:</span> ${currentTerm?.termNumber} (${currentTerm?.year})
              </div>
            </div>

            <table>
              <thead>
                <tr>
                  <th>Subject</th>
                  <th style="text-align:center; width: 80px;">Score (/3)</th>
                  <th style="text-align:left; width: 120px;">Remark</th>
                </tr>
              </thead>
              <tbody>
                ${tableRows || '<tr><td colspan="3" style="text-align:center; padding: 20px; color: #999;">No marks recorded for this term.</td></tr>'}
              </tbody>
            </table>

            <div class="summary">
              <div class="summary-grid">
                <div class="summary-item">
                  <div class="info-label">Total Score</div>
                  <div class="summary-val">${totalScore}</div>
                </div>
                <div class="summary-item">
                  <div class="info-label">Average</div>
                  <div class="summary-val">${average}%</div>
                </div>
                <div class="summary-item">
                  <div class="info-label">Aggregates</div>
                  <div class="summary-val">${totalPoints}</div>
                </div>
              </div>
            </div>

            <div class="footer">
              <div class="sign-box">Class Teacher's Signature</div>
              <div class="sign-box">Head Teacher's Signature</div>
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
    } catch (e) {
      console.error(e);
      alert('Failed to generate reports');
    } finally {
      setGenerating(false);
    }
  };

  const handlePrintMarksheet = async () => {
    if (!selectedClass || !selectedTerm || students.length === 0) return;
    
    setGenerating(true);
    try {
      const allSubjects = await db.subjects.where({ level: currentClass!.level }).toArray();
      const allMarks = await db.marks.where({ termId: selectedTerm }).toArray();

      let thContent = '';
      allSubjects.forEach(sub => {
         thContent += `<th class="rotate"><div><span>${sub.name.substring(0, 15)}</span></div></th>`;
      });

      let trContent = '';
      
      const studentData = students.map(student => {
        const studentMarks = allMarks.filter(m => m.studentId === student.id && m.assessmentType === 'EOT');
        let total = 0;
        let subjectsTaken = 0;
        const markRowHtml = allSubjects.map(sub => {
          const m = studentMarks.find(mark => mark.subjectId === sub.id);
          if (m) {
            const { grade } = getGrade(m.score, currentClass!.level);
            total += parseFloat(grade);
            subjectsTaken++;
            return `<td class="num">${grade}</td>`;
          }
          return `<td class="num empty">-</td>`;
        }).join('');
        
        return {
          student,
          markRowHtml,
          total: Number(total.toFixed(2)),
          average: subjectsTaken > 0 ? (total / subjectsTaken).toFixed(2) : 0
        };
      });

      // Sort by total desc
      studentData.sort((a, b) => b.total - a.total);

      studentData.forEach((data, index) => {
        trContent += `
          <tr>
            <td>${index + 1}</td>
            <td class="name">${data.student.firstName} ${data.student.lastName}</td>
            ${data.markRowHtml}
            <td class="num summary-col font-bold">${data.total}</td>
            <td class="num summary-col">${data.average}</td>
          </tr>
        `;
      });

      let printContent = `
        <html>
        <head>
          <title>Class Marksheet - ${currentClass?.name}</title>
          <style>
            @page { size: A4 landscape; margin: 15mm; }
            body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; margin: 0; background: #fff; color: #222; font-size: 10px; }
            .header { text-align: center; margin-bottom: 20px; }
            .school-name { font-size: 20px; font-weight: 800; color: #1A2B4B; text-transform: uppercase; }
            .doc-title { font-size: 14px; font-weight: bold; margin-top: 5px; text-transform: uppercase;}
            .meta-bar { display: flex; justify-content: space-between; border-bottom: 2px solid #1A2B4B; padding-bottom: 10px; margin-bottom: 15px; font-size: 12px; font-weight: bold;}
            
            table { width: 100%; border-collapse: collapse; }
            th, td { border: 1px solid #cbd5e1; padding: 4px; text-align: center; }
            th { background-color: #f1f5f9; color: #334155; font-size: 9px; font-weight: bold; text-transform: uppercase; vertical-align: bottom; }
            
            /* Angled headers for subjects */
            th.rotate { height: 100px; white-space: nowrap; }
            th.rotate > div { transform: translate(12px, 40px) rotate(315deg); width: 30px; }
            th.rotate > div > span { border-bottom: 1px solid #ccc; padding: 5px 10px; display: inline-block;}
            
            td.name { text-align: left; font-weight: bold; font-size: 11px; white-space: nowrap;}
            td.num { font-family: monospace; font-size: 11px; }
            td.empty { color: #cbd5e1; }
            td.summary-col { background-color: #f8fafc; }
            
            @media print {
              html, body { width: 297mm; height: 210mm; }
            }
          </style>
        </head>
        <body>
          ${generateHeaderHTML(school)}
          <div class="header">
            <div class="doc-title">Master Marksheet</div>
          </div>
          <div class="meta-bar">
            <div>Class: ${currentClass?.name}</div>
            <div>Term: ${currentTerm?.termNumber} (${currentTerm?.year})</div>
            <div>Enrolment: ${students.length}</div>
          </div>
          
          <table>
            <thead>
              <tr>
                <th style="width:30px">Pos</th>
                <th style="text-align: left;">Student Name</th>
                ${thContent}
                <th class="summary-col">Total</th>
                <th class="summary-col">Avg</th>
              </tr>
            </thead>
            <tbody>
              ${trContent || '<tr><td colspan="100%">No marks found</td></tr>'}
            </tbody>
          </table>
          ${generateFooterHTML(school)}
        </body>
        </html>
      `;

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
    } catch (e) {
      console.error(e);
      alert('Failed to generate marksheet');
    } finally {
      setGenerating(false);
    }
  }

  const handlePrintAdmissions = async () => {
    if (!selectedClass || students.length === 0) return;
    
    setGenerating(true);
    
    try {
      const today = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

      let printContent = `
        <html>
        <head>
          <title>Admission Letters - ${currentClass?.name}</title>
          <style>
            @page { size: A4 portrait; margin: 0; }
            body { font-family: 'Times New Roman', Times, serif; margin: 0; background: #fff; color: #000; }
            .letter-page { page-break-after: always; width: 210mm; min-height: 297mm; padding: 25mm 20mm; box-sizing: border-box; position: relative; line-height: 1.6;}
            .header { text-align: center; margin-bottom: 40px; padding-bottom: 20px; border-bottom: 2px solid #000; }
            .school-name { font-size: 28px; font-weight: 900; text-transform: uppercase; font-family: 'Helvetica Neue', sans-serif;}
            .motto { font-style: italic; font-size: 14px; margin: 5px 0; }
            .address { font-size: 12px; }
            .ref-date { display: flex; justify-content: space-between; margin-bottom: 30px; font-weight: bold; }
            .salutation { margin-bottom: 20px; font-weight: bold; }
            .subject { text-align: center; text-decoration: underline; font-weight: bold; font-size: 16px; margin-bottom: 25px; text-transform: uppercase; }
            .body-text { text-align: justify; margin-bottom: 30px; }
            .requirements { margin-left: 20px; margin-bottom: 30px; }
            .sign-off { margin-top: 50px; }
            .signature-line { width: 200px; border-bottom: 1px dashed #000; margin-bottom: 5px; margin-top: 40px;}
            
            @media print {
              html, body { width: 210mm; height: 297mm; }
            }
          </style>
        </head>
        <body>
      `;

      for (const student of students) {
        printContent += `
          <div class="letter-page">
            ${generateHeaderHTML(school)}
            
            <div class="ref-date">
              <div>Ref: ADM/${new Date().getFullYear()}/${student.admissionNumber || student.id}</div>
              <div>Date: ${today}</div>
            </div>

            <div class="salutation">Dear Parent / Guardian of ${student.firstName} ${student.lastName},</div>
            
            <div class="subject">RE: OFFER OF ADMISSION INTO ${currentClass?.name.toUpperCase()}</div>
            
            <div class="body-text">
              I am pleased to inform you that <strong>${student.firstName} ${student.lastName}</strong> has been offered a place at ${school?.name || 'our school'} in <strong>${currentClass?.name}</strong> for the upcoming academic session. 
              <br><br>
              This offer is based on the satisfactory performance and conduct exhibited during the application process. We believe that your child will make a significant contribution to our school community and thrive in our academic environment.
              <br><br>
              To formally accept this offer, please ensure the following requirements are met by the reporting date:
            </div>
            
            <ul class="requirements">
              <li>Payment of the admission fee and first term's tuition.</li>
              <li>Provision of a valid birth certificate or National ID (LIN).</li>
              <li>Completed medical examination form.</li>
              <li>Two recent passport-sized photographs.</li>
              <li>Previous school leaving certificate or report card (if applicable).</li>
            </ul>

            <div class="body-text">
              We look forward to welcoming ${student.firstName} to our institution and partnering with you to provide a solid foundation for their future. Should you have any inquiries, please contact the administrative office.
            </div>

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
    } catch (e) {
      console.error(e);
      alert('Failed to generate admission letters');
    } finally {
      setGenerating(false);
    }
  };

  const handlePrintUNEB = async () => {
    if (!selectedClass || students.length === 0) return;
    
    setGenerating(true);
    
    try {
      const sortedStudents = [...students].sort((a, b) => a.lastName.localeCompare(b.lastName));
      
      let trContent = '';
      sortedStudents.forEach((student, index) => {
        const dob = student.dob ? new Date(student.dob).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '';
        trContent += `
          <tr>
            <td>${index + 1}</td>
            <td class="blank-col"></td>
            <td class="name-caps">${student.lastName}</td>
            <td class="name-caps">${student.firstName}</td>
            <td>${student.gender}</td>
            <td>${dob}</td>
            <td class="mono">${student.lin || ''}</td>
            <td class="blank-col"></td>
          </tr>
        `;
      });

      let printContent = `
        <html>
        <head>
          <title>UNEB Registration Draft - ${currentClass?.name}</title>
          <style>
            @page { size: A4 landscape; margin: 15mm; }
            body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; margin: 0; background: #fff; color: #000; font-size: 11px; }
            .header { text-align: center; margin-bottom: 20px; }
            .school-name { font-size: 20px; font-weight: bold; text-transform: uppercase; }
            .doc-title { font-size: 16px; font-weight: bold; margin-top: 5px; text-decoration: underline; }
            .meta-bar { display: flex; justify-content: space-between; margin-bottom: 15px; font-size: 12px; font-weight: bold;}
            
            table { width: 100%; border-collapse: collapse; }
            th, td { border: 1px solid #000; padding: 6px; text-align: center; }
            th { background-color: #f0f0f0; font-size: 10px; font-weight: bold; text-transform: uppercase; }
            
            td.name-caps { text-align: left; text-transform: uppercase; font-weight: bold; font-size: 12px; white-space: nowrap;}
            td.blank-col { width: 80px; }
            td.mono { font-family: monospace; font-size: 12px; letter-spacing: 1px;}
            
            .instructions { margin-top: 20px; font-size: 10px; font-style: italic; }
            
            @media print {
              html, body { width: 297mm; height: 210mm; }
            }
          </style>
        </head>
        <body>
          ${generateHeaderHTML(school)}
          <div class="header">
            <div class="doc-title">UNEB CANDIDATE REGISTRATION DRAFT SHEET</div>
          </div>
          <div class="meta-bar">
            <div>CENTRE NO: _______________</div>
            <div>CLASS: ${currentClass?.name}</div>
            <div>YEAR: ${new Date().getFullYear()}</div>
            <div>TOTAL CANDIDATES: ${students.length}</div>
          </div>
          
          <table>
            <thead>
              <tr>
                <th style="width:30px">S/N</th>
                <th>INDEX NO.</th>
                <th style="text-align: left;">SURNAME</th>
                <th style="text-align: left;">OTHER NAMES</th>
                <th style="width:40px">SEX</th>
                <th>D.O.B</th>
                <th>LIN / NIN</th>
                <th>CANDIDATE SIGNATURE</th>
              </tr>
            </thead>
            <tbody>
              ${trContent || '<tr><td colspan="8">No candidates found</td></tr>'}
            </tbody>
          </table>
          
          <div class="instructions">
            * INSTRUCTIONS: Candidates must verify the spelling of their names and their date of birth before signing. Names must match the birth certificate exactly.
          </div>
          ${generateFooterHTML(school)}
        </body>
        </html>
      `;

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
    } catch (e) {
      console.error(e);
      alert('Failed to generate UNEB sheets');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-xl font-bold text-[#1A2B4B] mb-6">Reports & Documents</h1>

      {/* Target Selector */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4 mb-6">
        <h2 className="text-sm font-bold text-[#1A2B4B] mb-3 border-b border-gray-100 pb-2">1. Select Target Class & Term</h2>
        <div className="flex gap-4 max-w-lg">
          <div className="flex-1">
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
          <div className="flex-1">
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
        </div>
        {selectedClass && (
          <p className="text-[10px] text-green-600 mt-2 font-bold">
            Targeting {students.length} students in this class.
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Report Cards Generator */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4 flex flex-col">
          <div className="flex items-center gap-2 mb-2 text-[#1A2B4B]">
            <FileText size={18} />
            <h2 className="text-sm font-bold">Batch Report Cards</h2>
          </div>
          <p className="text-gray-500 mb-4 text-xs">Generate paginated report cards for the entire class. The document will open in a new tab formatted for A4 printing.</p>
          
          <div className="mt-auto pt-4">
            <p className="text-[9px] text-gray-400 mb-2 uppercase font-bold text-center">Note: Select 'Save as PDF' in the print dialog</p>
            <button 
              onClick={handlePrintReports}
              disabled={!selectedClass || !selectedTerm || generating}
              className="w-full px-3 py-2 bg-[#1A2B4B] text-white rounded text-xs font-semibold hover:bg-[#14213D] disabled:bg-gray-300 disabled:cursor-not-allowed flex justify-center items-center gap-2"
            >
              <Printer size={14} />
              {generating ? 'Generating...' : 'Generate & Print PDF'}
            </button>
          </div>
        </div>

        {/* Marksheet Generator */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4 flex flex-col">
          <div className="flex items-center gap-2 mb-2 text-[#1A2B4B]">
            <TableIcon size={18} />
            <h2 className="text-sm font-bold">Class Master Marksheet</h2>
          </div>
          <p className="text-gray-500 mb-4 text-xs">Generate a wide, landscape grid showing all students and their EOT scores across all subjects, automatically ranked.</p>
          
          <div className="mt-auto pt-4">
            <p className="text-[9px] text-gray-400 mb-2 uppercase font-bold text-center">Note: Document formatted for A4 Landscape</p>
            <button 
              onClick={handlePrintMarksheet}
              disabled={!selectedClass || !selectedTerm || generating}
              className="w-full px-3 py-2 border border-[#1A2B4B] text-[#1A2B4B] rounded text-xs font-semibold hover:bg-gray-50 disabled:border-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed flex justify-center items-center gap-2"
            >
              <Printer size={14} />
              {generating ? 'Processing...' : 'Generate Marksheet Grid'}
            </button>
          </div>
        </div>

        {/* Admission Letters */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4 flex flex-col">
          <div className="flex items-center gap-2 mb-2 text-[#1A2B4B]">
            <Mail size={18} />
            <h2 className="text-sm font-bold">Admission Letters</h2>
          </div>
          <p className="text-gray-500 mb-4 text-xs">Generate formal admission letters for all students in the selected class. Includes school requirements and sign-off.</p>
          
          <div className="mt-auto pt-4">
            <p className="text-[9px] text-gray-400 mb-2 uppercase font-bold text-center">Note: Term selection not required</p>
            <button 
              onClick={handlePrintAdmissions}
              disabled={!selectedClass || generating}
              className="w-full px-3 py-2 border border-[#1A2B4B] text-[#1A2B4B] rounded text-xs font-semibold hover:bg-gray-50 disabled:border-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed flex justify-center items-center gap-2"
            >
              <Printer size={14} />
              {generating ? 'Processing...' : 'Generate Admission Letters'}
            </button>
          </div>
        </div>

        {/* UNEB Registration Sheets */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4 flex flex-col">
          <div className="flex items-center gap-2 mb-2 text-[#1A2B4B]">
            <ClipboardList size={18} />
            <h2 className="text-sm font-bold">UNEB Registration Drafts</h2>
          </div>
          <p className="text-gray-500 mb-4 text-xs">Export student personal details formatted as a UNEB candidate verification grid with signature columns.</p>
          
          <div className="mt-auto pt-4">
            <p className="text-[9px] text-gray-400 mb-2 uppercase font-bold text-center">Note: Formatted for A4 Landscape</p>
            <button 
              onClick={handlePrintUNEB}
              disabled={!selectedClass || generating}
              className="w-full px-3 py-2 border border-[#1A2B4B] text-[#1A2B4B] rounded text-xs font-semibold hover:bg-gray-50 disabled:border-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed flex justify-center items-center gap-2"
            >
              <Printer size={14} />
              {generating ? 'Processing...' : 'Generate UNEB Export'}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
