import Dexie, { Table } from 'dexie';
import { School, Term, Class, Subject, Student, Guardian, Mark, FeeLedger, Attendance, Enrollment, Level } from './types';

export class SchoolDatabase extends Dexie {
  school!: Table<School>;
  terms!: Table<Term>;
  classes!: Table<Class>;
  subjects!: Table<Subject>;
  students!: Table<Student>;
  guardians!: Table<Guardian>;
  marks!: Table<Mark>;
  feeLedger!: Table<FeeLedger>;
  attendance!: Table<Attendance>;
  enrollments!: Table<Enrollment>;

  constructor() {
    super('SchoolManagementDB');
    this.version(1).stores({
      school: '++id',
      terms: '++id, [year+termNumber]',
      classes: '++id, level',
      subjects: '++id, level',
      students: '++id, admissionNumber, classId, guardianId, status',
      guardians: '++id, phone',
      marks: '++id, studentId, subjectId, termId, [studentId+termId], [classId+termId+subjectId]', // Added composite indexes
      feeLedger: '++id, studentId, termId'
    });
    
    this.version(2).stores({
      attendance: '++id, studentId, classId, date, [classId+date]'
    });
    
    this.version(3).stores({
      enrollments: '++id, studentId, classId, year, [studentId+year]'
    });
  }
}

export const db = new SchoolDatabase();

export async function setupSchoolLevel(level: 'Primary' | 'Secondary' | 'Both') {
  const allClasses = await db.classes.toArray();
  const allSubjects = await db.subjects.toArray();

  const addIfMissingClass = async (name: string, lvl: Level) => {
     const existing = allClasses.find(c => c.name === name);
     if (!existing) {
       await db.classes.add({ name, level: lvl });
       allClasses.push({ name, level: lvl });
     }
  };
  
  const addIfMissingSubject = async (name: string, lvl: Level, isCompulsory: boolean) => {
     const existing = allSubjects.find(s => s.name === name && s.level === lvl);
     if (!existing) {
       await db.subjects.add({ name, level: lvl, isCompulsory });
       allSubjects.push({ name, level: lvl, isCompulsory });
     }
  };

  if (level === 'Primary' || level === 'Both') {
     await addIfMissingClass('P.1', Level.PRIMARY);
     await addIfMissingClass('P.2', Level.PRIMARY);
     await addIfMissingClass('P.3', Level.PRIMARY);
     await addIfMissingClass('P.4', Level.PRIMARY);
     await addIfMissingClass('P.5', Level.PRIMARY);
     await addIfMissingClass('P.6', Level.PRIMARY);
     await addIfMissingClass('P.7', Level.PRIMARY);

     await addIfMissingSubject('Mathematics', Level.PRIMARY, true);
     await addIfMissingSubject('English', Level.PRIMARY, true);
     await addIfMissingSubject('Science', Level.PRIMARY, true);
     await addIfMissingSubject('Social Studies', Level.PRIMARY, true);
  }
  
  if (level === 'Secondary' || level === 'Both') {
     await addIfMissingClass('S.1', Level.O_LEVEL);
     await addIfMissingClass('S.2', Level.O_LEVEL);
     await addIfMissingClass('S.3', Level.O_LEVEL);
     await addIfMissingClass('S.4', Level.O_LEVEL);
     await addIfMissingClass('S.5', Level.A_LEVEL);
     await addIfMissingClass('S.6', Level.A_LEVEL);

     await addIfMissingSubject('Mathematics', Level.O_LEVEL, true);
     await addIfMissingSubject('English Language', Level.O_LEVEL, true);
     await addIfMissingSubject('Physics', Level.O_LEVEL, true);
     await addIfMissingSubject('Chemistry', Level.O_LEVEL, true);
     await addIfMissingSubject('Biology', Level.O_LEVEL, true);
     await addIfMissingSubject('Geography', Level.O_LEVEL, true);
     await addIfMissingSubject('History', Level.O_LEVEL, true);
     
     await addIfMissingSubject('Literature in English', Level.O_LEVEL, false);
     await addIfMissingSubject('Christian Religious Education', Level.O_LEVEL, false);
     await addIfMissingSubject('Agriculture', Level.O_LEVEL, false);
     await addIfMissingSubject('Fine Art', Level.O_LEVEL, false);
     await addIfMissingSubject('Computer Studies', Level.O_LEVEL, false);
     await addIfMissingSubject('Commerce', Level.O_LEVEL, false);
  }
}

// Seed initial data if empty
export async function seedDatabase() {
  const schoolCount = await db.school.count();
  if (schoolCount === 0) {
    const generatedSchoolId = 'SCH-' + Math.random().toString(36).substr(2, 6).toUpperCase();
    await db.school.add({
      schoolId: generatedSchoolId,
      name: 'Excel High School',
      motto: 'Strive for Excellence',
      address: 'Kampala, Uganda'
    });
    
    const termId = await db.terms.add({
      year: new Date().getFullYear(),
      termNumber: 1,
      status: 'Open'
    });

    await db.school.update(1, { currentTermId: termId });

    const p1Id = await db.classes.add({ name: 'P.1', level: 'Primary' as any });
    const s1Id = await db.classes.add({ name: 'S.1', level: 'O-Level' as any });

    await db.subjects.bulkAdd([
      { name: 'Mathematics', level: 'Primary' as any },
      { name: 'English', level: 'Primary' as any },
      { name: 'Science', level: 'Primary' as any },
      { name: 'Social Studies', level: 'Primary' as any },
      { name: 'Mathematics', level: Level.O_LEVEL },
      { name: 'English Language', level: Level.O_LEVEL },
      { name: 'Physics', level: Level.O_LEVEL },
      { name: 'Chemistry', level: Level.O_LEVEL },
      { name: 'Biology', level: Level.O_LEVEL },
    ]);
    
    // Also try to setup the level correctly if not populated
    await setupSchoolLevel('Both');
  }
}
