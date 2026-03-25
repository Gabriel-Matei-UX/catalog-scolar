export interface User {
  id: number;
  email: string;
  nickname: string;
  password: string;
  role: 'admin' | 'teacher' | 'parent';
  linkedStudentId?: string;
}
