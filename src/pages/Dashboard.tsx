import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { CheckCircle2, Clock, AlertCircle, FileText, UserCircle2 } from 'lucide-react';

export default function Dashboard() {
  const studentsCount = useLiveQuery(() => db.students.count()) || 0;
  const classesCount = useLiveQuery(() => db.classes.count()) || 0;
  
  // For demonstration purposes, allow toggling the role view
  const [role, setRole] = useState<'HeadTeacher' | 'SubjectTeacher'>('HeadTeacher');

  return (
    <div className="p-6">
      <div className="flex justify-between items-end mb-6 border-b border-gray-200 pb-4">
        <div>
          <h2 className="text-xl font-bold text-[#1A2B4B]">Dashboard Overview</h2>
          <p className="text-xs text-gray-500 mt-1">Welcome back. Here is what is happening today.</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Preview Role View:</span>
          <select 
            value={role} 
            onChange={(e) => setRole(e.target.value as any)}
            className="text-xs border border-gray-300 rounded px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white shadow-sm font-semibold text-[#1A2B4B]"
          >
            <option value="HeadTeacher">Head Teacher / Admin</option>
            <option value="SubjectTeacher">Subject Teacher</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs text-gray-500 uppercase font-bold tracking-wider">Total Students</div>
            <div className="text-2xl font-black text-[#1A2B4B] mt-1">{studentsCount}</div>
          </div>
          <UserCircle2 size={32} className="text-gray-300" />
        </div>
        <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs text-gray-500 uppercase font-bold tracking-wider">Active Classes</div>
            <div className="text-2xl font-black text-[#1A2B4B] mt-1">{classesCount}</div>
          </div>
          <FileText size={32} className="text-gray-300" />
        </div>
        <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs text-gray-500 uppercase font-bold tracking-wider">System Health</div>
            <div className="text-xl font-black text-green-600 mt-1 flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-green-500"></div> Online</div>
          </div>
          <CheckCircle2 size={32} className="text-green-100" />
        </div>
        <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs text-gray-500 uppercase font-bold tracking-wider">Storage Status</div>
            <div className="text-xl font-black text-blue-600 mt-1">IndexedDB</div>
          </div>
          <AlertCircle size={32} className="text-blue-100" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {role === 'HeadTeacher' ? (
          <>
            {/* Head Teacher View: Pending Approvals & School Stats */}
            <div className="lg:col-span-2 bg-white rounded-lg border border-gray-200 shadow-sm">
              <div className="px-4 py-3 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                <h3 className="text-sm font-bold text-[#1A2B4B] flex items-center gap-2">
                  <AlertCircle size={16} className="text-amber-500" /> Pending Mark Approvals
                </h3>
                <span className="bg-amber-100 text-amber-700 text-[10px] px-2 py-0.5 rounded font-bold">3 Pending</span>
              </div>
              <div className="p-0">
                <table className="w-full text-left text-xs">
                  <thead className="bg-white text-gray-400 uppercase font-bold text-[10px]">
                    <tr>
                      <th className="px-4 py-2 font-semibold">Class</th>
                      <th className="px-4 py-2 font-semibold">Subject</th>
                      <th className="px-4 py-2 font-semibold">Teacher</th>
                      <th className="px-4 py-2 font-semibold">Status</th>
                      <th className="px-4 py-2 text-right font-semibold">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    <tr className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-semibold text-[#1A2B4B]">S.4</td>
                      <td className="px-4 py-3 text-gray-600">Mathematics (EOT)</td>
                      <td className="px-4 py-3 text-gray-600">Mr. Kisaakye</td>
                      <td className="px-4 py-3"><span className="text-amber-600 font-medium bg-amber-50 px-2 py-1 rounded text-[10px]">Submitted</span></td>
                      <td className="px-4 py-3 text-right">
                        <button className="text-blue-600 font-semibold hover:underline">Review</button>
                      </td>
                    </tr>
                    <tr className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-semibold text-[#1A2B4B]">P.7</td>
                      <td className="px-4 py-3 text-gray-600">Science (EOT)</td>
                      <td className="px-4 py-3 text-gray-600">Mrs. Nakato</td>
                      <td className="px-4 py-3"><span className="text-amber-600 font-medium bg-amber-50 px-2 py-1 rounded text-[10px]">Submitted</span></td>
                      <td className="px-4 py-3 text-right">
                        <button className="text-blue-600 font-semibold hover:underline">Review</button>
                      </td>
                    </tr>
                    <tr className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-semibold text-[#1A2B4B]">S.1</td>
                      <td className="px-4 py-3 text-gray-600">English Language (BOT)</td>
                      <td className="px-4 py-3 text-gray-600">Ms. Apio</td>
                      <td className="px-4 py-3"><span className="text-red-600 font-medium bg-red-50 px-2 py-1 rounded text-[10px]">Overdue</span></td>
                      <td className="px-4 py-3 text-right">
                        <button className="text-gray-400 font-semibold cursor-not-allowed">Waiting</button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 shadow-sm flex flex-col">
              <div className="px-4 py-3 border-b border-gray-100 bg-gray-50/50">
                <h3 className="text-sm font-bold text-[#1A2B4B]">School Overview</h3>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-center">
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="font-semibold text-gray-600">Fee Collection (Term 1)</span>
                      <span className="font-bold text-[#1A2B4B]">68%</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2">
                      <div className="bg-green-500 h-2 rounded-full" style={{ width: '68%' }}></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="font-semibold text-gray-600">Attendance Today</span>
                      <span className="font-bold text-[#1A2B4B]">92%</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2">
                      <div className="bg-blue-500 h-2 rounded-full" style={{ width: '92%' }}></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="font-semibold text-gray-600">Report Cards Generated</span>
                      <span className="font-bold text-[#1A2B4B]">15%</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2">
                      <div className="bg-amber-500 h-2 rounded-full" style={{ width: '15%' }}></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        ) : (
          <>
            {/* Subject Teacher View: Today's Tasks */}
            <div className="lg:col-span-2 bg-white rounded-lg border border-gray-200 shadow-sm">
              <div className="px-4 py-3 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                <h3 className="text-sm font-bold text-[#1A2B4B] flex items-center gap-2">
                  <Clock size={16} className="text-blue-500" /> Today's Tasks
                </h3>
              </div>
              <div className="p-0">
                <ul className="divide-y divide-gray-100">
                  <li className="p-4 hover:bg-gray-50 flex items-start gap-4">
                    <div className="mt-0.5"><div className="w-4 h-4 rounded border-2 border-gray-300"></div></div>
                    <div className="flex-1">
                      <h4 className="text-xs font-bold text-[#1A2B4B]">Enter EOT Marks for S.4 Mathematics</h4>
                      <p className="text-[10px] text-gray-500 mt-1">Deadline: Friday, 4:00 PM</p>
                    </div>
                    <button className="px-3 py-1 bg-blue-50 text-blue-600 text-[10px] font-bold rounded uppercase">Go to Marks</button>
                  </li>
                  <li className="p-4 hover:bg-gray-50 flex items-start gap-4 opacity-50">
                    <div className="mt-0.5"><CheckCircle2 size={18} className="text-green-500" /></div>
                    <div className="flex-1">
                      <h4 className="text-xs font-bold text-gray-500 line-through">Take morning attendance for S.3 Blue</h4>
                      <p className="text-[10px] text-gray-400 mt-1">Completed at 8:15 AM</p>
                    </div>
                  </li>
                  <li className="p-4 hover:bg-gray-50 flex items-start gap-4">
                    <div className="mt-0.5"><div className="w-4 h-4 rounded border-2 border-gray-300"></div></div>
                    <div className="flex-1">
                      <h4 className="text-xs font-bold text-[#1A2B4B]">Submit Conduct Remarks for Report Cards</h4>
                      <p className="text-[10px] text-gray-500 mt-1">Class Teacher Duty: S.3 Blue</p>
                    </div>
                  </li>
                </ul>
              </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 shadow-sm flex flex-col">
              <div className="px-4 py-3 border-b border-gray-100 bg-gray-50/50">
                <h3 className="text-sm font-bold text-[#1A2B4B]">My Classes Timetable</h3>
              </div>
              <div className="p-0">
                <ul className="divide-y divide-gray-100 text-xs">
                  <li className="px-4 py-3 flex justify-between">
                    <span className="font-bold text-gray-600">08:00 AM - 09:20 AM</span>
                    <span className="font-semibold text-[#1A2B4B]">S.4 Math</span>
                  </li>
                  <li className="px-4 py-3 flex justify-between bg-blue-50/50 border-l-2 border-blue-500">
                    <span className="font-bold text-blue-600">09:20 AM - 10:40 AM</span>
                    <span className="font-bold text-[#1A2B4B]">S.3 Blue Math</span>
                  </li>
                  <li className="px-4 py-3 flex justify-between text-gray-400">
                    <span className="font-bold">10:40 AM - 11:10 AM</span>
                    <span className="font-semibold uppercase tracking-wider text-[10px]">Break</span>
                  </li>
                  <li className="px-4 py-3 flex justify-between">
                    <span className="font-bold text-gray-600">11:10 AM - 12:30 PM</span>
                    <span className="font-semibold text-[#1A2B4B]">S.1 Math</span>
                  </li>
                </ul>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
