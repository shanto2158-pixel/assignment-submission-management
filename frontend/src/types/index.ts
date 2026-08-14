export type UserRole = 'Admin' | 'Teacher' | 'Student';

export interface User {
  id: number;
  fullName: string;
  email: string;
  role: UserRole;
  classId?: number | null;
  className?: string | null;
  createdAt: string;
}

export interface ClassItem {
  id: number;
  name: string;
  code: string;
  description: string;
  studentCount: number;
  subjectCount: number;
}

export interface SubjectItem {
  id: number;
  name: string;
  code: string;
  classId: number;
  className: string;
  teacherName?: string | null;
  teacherId?: number | null;
}

export interface Assignment {
  id: number;
  title: string;
  description: string;
  classId: number;
  className: string;
  subjectId: number;
  subjectName: string;
  teacherId: number;
  teacherName: string;
  deadline: string;
  maxMarks: number;
  status: 'Draft' | 'Published' | 'Closed';
  isPublished: boolean;
  createdAt: string;
  submissionCount: number;
  mySubmission?: Submission | null;
}

export interface Submission {
  id: number;
  assignmentId: number;
  assignmentTitle: string;
  maxMarks: number;
  deadline: string;
  studentId: number;
  studentName: string;
  studentEmail: string;
  contentText: string;
  attachmentUrl?: string | null;
  submittedAt: string;
  updatedAt: string;
  status: 'Submitted' | 'Graded' | 'NeedsRevision' | 'Late';
  marks?: number | null;
  teacherFeedback?: string | null;
  gradedAt?: string | null;
  gradedByName?: string | null;
}

export interface DashboardStats {
  totalUsers: number;
  totalTeachers: number;
  totalStudents: number;
  totalClasses: number;
  totalSubjects: number;
  totalAssignments: number;
  totalSubmissions: number;
  pendingSubmissionsToGrade: number;
}

export interface AuthResponse {
  token: string;
  user: User;
}
