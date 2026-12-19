import { getApiConfig } from './apiConfig';

export type Grade = { score: number | null; feedback: string | null };
export type GradeChange = Grade & { student_id: number };
export type GradeRow = GradeChange & { full_name: string };
export type FormalGrade = 'midterm' | 'final';
export type ClassGradeRow = {
  student_id: number; full_name: string; average: number | null; midterm: Grade; final: Grade;
};
export type SessionGrades = { rows: GradeRow[]; can_edit: boolean; block_reason: string | null };
export type ClassGrades = {
  rows: ClassGradeRow[]; can_edit: boolean; edit_block_reason: string | null; deadline: string | null; overdue: boolean;
  locked: { at: string; by_name: string | null } | null; can_lock: boolean; lock_block_reason: string | null;
  can_unlock: boolean; can_remind: boolean;
};
export type StudentGrades = {
  locked: boolean; average: number | null; midterm: Grade; final: Grade;
  continuous: (Grade & { id: number; date?: string; start_time: string | null })[];
};

const { baseURL, headers } = getApiConfig();

async function request<T>(path: string, options: RequestInit = {}) {
  const response = await fetch(baseURL + path, { ...options, headers: {
    ...headers, Authorization: 'Bearer ' + localStorage.getItem('token'),
  }, cache: 'no-store' });
  const json = await response.json().catch(() => null);
  if (!response.ok || !json?.success) throw new Error(json?.message || 'Không xử lý được điểm. Vui lòng thử lại.');
  return json.data as T;
}

const save = (path: string, results: GradeChange[], signal: AbortSignal) =>
  request<void>(path, { method: 'PUT', body: JSON.stringify({ results }), signal });

export const gradebookService = {
  session: (id: number, signal: AbortSignal) => request<SessionGrades>(`/schedules/${id}/grades`, { signal }),
  saveSession: (id: number, rows: GradeChange[], signal: AbortSignal) => save(`/schedules/${id}/grades`, rows, signal),
  class: (id: number, signal: AbortSignal) => request<ClassGrades>(`/classes/${id}/grades`, { signal }),
  saveClass: (id: number, type: FormalGrade, rows: GradeChange[], signal: AbortSignal) =>
    save(`/classes/${id}/grades/${type}`, rows, signal),
  student: (classId: number, signal: AbortSignal) => request<StudentGrades>(`/students/me/grades?class_id=${classId}`, { signal }),
  studentForStaff: (studentId: number, classId: number, signal: AbortSignal) =>
    request<StudentGrades>(`/students/${studentId}/grades?class_id=${classId}`, { signal }),
  lock: (classId: number, signal: AbortSignal) => request<void>(`/classes/${classId}/grades/lock`, { method: 'POST', signal }),
  unlock: (classId: number, signal: AbortSignal) => request<void>(`/classes/${classId}/grades/lock`, { method: 'DELETE', signal }),
  remind: (classId: number, signal: AbortSignal) => request<{ sent: boolean; reason: string }>(
    `/classes/${classId}/grades/remind`, { method: 'POST', signal },
  ),
};
