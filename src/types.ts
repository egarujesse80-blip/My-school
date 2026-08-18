export enum Level {
  PRIMARY = 'Primary',
  O_LEVEL = 'O-Level',
  A_LEVEL = 'A-Level',
}

export interface School {
  id?: number;
  schoolId?: string; // e.g. UG-1234
  name: string;
  motto: string;
  address: string;
  logo?: string;
  currentTermId?: number;
  level?: 'Primary' | 'Secondary' | 'Both';
  documentHeader?: string;
  documentFooter?: string;
  logoPosition?: 'left' | 'center' | 'right';
}

export interface Term {
  id?: number;
  year: number;
  termNumber: number; // 1, 2, 3
  status: 'Open' | 'Closed';
}

export interface Class {
  id?: number;
  name: string; // e.g., P.5 East, S.3 Blue
  level: Level;
}

export interface Subject {
  id?: number;
  name: string;
  level: Level;
  code?: string;
  isCompulsory?: boolean;
}

export interface Student {
  id?: number;
  firstName: string;
  lastName: string;
  gender: 'M' | 'F';
  dob: string;
  admissionNumber: string;
  admissionDate: string;
  classId: number;
  guardianId?: number;
  status: 'Active' | 'Transferred' | 'Left' | 'Graduated';
  photo?: string;
  lin?: string; // National ID or Learner Identification Number
}

export interface Guardian {
  id?: number;
  name: string;
  phone: string;
  address: string;
  relation: string;
}

export interface Mark {
  id?: number;
  studentId: number;
  subjectId: number;
  termId: number;
  assessmentType: 'BOT' | 'MOT' | 'EOT';
  score: number;
}

export interface FeeLedger {
  id?: number;
  studentId: number;
  termId: number;
  type: 'Charge' | 'Payment';
  amount: number;
  date: string;
  description: string;
}

export interface Attendance {
  id?: number;
  studentId: number;
  classId: number;
  date: string;
  status: 'Present' | 'Absent' | 'Late' | 'Excused';
}

export interface Enrollment {
  id?: number;
  studentId: number;
  classId: number;
  year: number;
}
