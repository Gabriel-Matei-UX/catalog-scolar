export interface Grade {
  id?: number;
  studentId: string;
  subjectId: string;
  teacherId: string;
  grade: 'Insuficient' | 'Suficient' | 'Bine' | 'Foarte Bine';
  createdAt?: string;
}
