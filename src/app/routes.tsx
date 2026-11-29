import { createBrowserRouter, Navigate, Outlet, useNavigate } from 'react-router';
import { PageState } from '../shared/components/PageState';
import { AdminLayout } from '../shared/components/AdminLayout';
import { DashboardPage } from '../features/dashboard/DashboardPage';
import { LeadsListPage } from '../features/crm/LeadsListPage';
import { LeadDetailPage } from '../features/crm/LeadDetailPage';
import { StudentsPage } from '../features/lms/StudentsPage';
import { StudentDetailPage } from '../features/lms/StudentDetailPage';
import { TeachersPage } from '../features/lms/TeachersPage';
import { CoursesPage } from '../features/lms/CoursesPage';
import { CourseDetailPage } from '@/features/lms/CourseDetail';
import { ClassesPage } from '../features/lms/ClassesPage';
import { ClassDetailPage } from '../features/lms/ClassDetailPage';
import { SessionDetailPage } from '../features/lms/SessionDetailPage';
import { SchedulePage } from '../features/lms/SchedulePage';
import { SchedulingPage } from '../features/lms/SchedulingPage';
import { MySchedulePage } from '../features/lms/MySchedulePage';
import { PaymentsPage } from '../features/finance/PaymentsPage';
import { InvoicesPage } from '../features/finance/InvoicesPage';
import { DebtsPage } from '../features/finance/DebtsPage';
import { AIPredictionsPage } from '../features/ai/AIPredictionsPage';
import { LoginPage } from '../features/auth/loginPage';
import { ProtectedRoute } from '../shared/components/ProtectedRoute';
import { RegisterPage } from '@/features/auth/registerPage';
import { RoomsPage } from '@/features/lms/RoomPage';
import { RoomDetailPage } from '@/features/lms/RoomDetailPage';
import { EmailSettingsPage } from '../features/settings/EmailSettingsPage';

import { AuthProvider } from '../shared/contexts/AuthContext';
import { LandingPage } from '../features/landing/LandingPage';
import { DemoLayout } from '../features/demo/DemoLayout';
import { DemoOverview, DemoLeads, DemoLeadDetail, DemoStudents, DemoStudentDetail, DemoClasses, DemoClassDetail, DemoPayments, DemoRisk, DemoNotFound } from '../features/demo/DemoPages';

function NotFoundPage() {
  const navigate = useNavigate();
  return <PageState title="Không tìm thấy trang" description="Liên kết không tồn tại hoặc đã thay đổi."
    onBack={() => navigate('/dashboard', { replace: true })} backLabel="Về tổng quan" />;
}

function UnavailablePage() {
  const navigate = useNavigate();
  return <PageState title="Chức năng chưa được cung cấp" description="Vui lòng trở về tổng quan để tiếp tục làm việc."
    onBack={() => navigate('/dashboard', { replace: true })} backLabel="Về tổng quan" />;
}

const RootPage: React.FC = () => {
  const host = window.location.hostname.toLowerCase();

  // Kiểm tra xem có đang ở subdomain của một trung tâm (vd: anhduong.localhost, abc.smartedu.vn)
  const isTenantSubdomain =
    (host.includes('.localhost') && !host.startsWith('admin.')) ||
    (host.endsWith('.smartedu.vn') && !host.startsWith('admin.') && !host.startsWith('www.'));

  // Nếu đang ở subdomain trung tâm -> chuyển thẳng vào dashboard của trung tâm
  if (isTenantSubdomain) {
    return <Navigate to="/dashboard" replace />;
  }

  // Nếu ở host chính (localhost, smartedu.vn) -> luôn hiển thị Landing Page
  return <LandingPage />;
};

// Public demo never initializes or changes the visitor's real authentication session.
export const router = createBrowserRouter([
  {
    path: '/demo',
    element: <DemoLayout />,
    children: [
      { index: true, element: <DemoOverview /> },
      { path: 'crm/leads', element: <DemoLeads /> },
      { path: 'crm/leads/:id', element: <DemoLeadDetail /> },
      { path: 'lms/students', element: <DemoStudents /> },
      { path: 'lms/students/:id', element: <DemoStudentDetail /> },
      { path: 'lms/classes', element: <DemoClasses /> },
      { path: 'lms/classes/:id', element: <DemoClassDetail /> },
      { path: 'finance/payments', element: <DemoPayments /> },
      { path: 'ai/predictions', element: <DemoRisk /> },
      { path: '*', element: <DemoNotFound /> },
    ],
  },
  { element: <AuthProvider><Outlet /></AuthProvider>, children: [
  { path: '/', element: <RootPage /> },
  { path: '/landing', element: <LandingPage /> },

  { path: '/login', element: <LoginPage /> },
  { path: '/register', element: <RegisterPage /> },
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: '/',
        element: <AdminLayout />,
        children: [
          { path: 'dashboard', element: <DashboardPage /> },
          {
            path: 'crm',
            element: <ProtectedRoute roles={['admin', 'sale']} />,
            children: [
              { index: true, element: <Navigate to="/crm/leads" replace /> },
              { path: 'leads', element: <LeadsListPage /> },
              { path: 'leads/:id', element: <LeadDetailPage /> },
            ],
          },
          {
            path: 'lms',
            children: [
              { index: true, element: <Navigate to="/lms/classes" replace /> },
              {
                element: <ProtectedRoute roles={['admin', 'sale', 'teacher']} />,
                children: [
                  { path: 'students', element: <StudentsPage /> },
                ],
              },
              {
                element: <ProtectedRoute roles={['admin', 'sale', 'teacher', 'student']} />,
                children: [{ path: 'students/:id', element: <StudentDetailPage /> }],
              },
              {
                element: <ProtectedRoute roles={['student']} />,
                children: [{ path: 'my-profile', element: <StudentDetailPage /> }],
              },
              {
                element: <ProtectedRoute roles={['admin']} />,
                children: [
                  { path: 'teachers', element: <TeachersPage /> },
                  { path: 'rooms', element: <RoomsPage /> },
                  { path: 'rooms/:id', element: <RoomDetailPage /> },
                  { path: 'schedule', element: <SchedulePage /> },
                  { path: 'scheduling', element: <SchedulingPage /> },
                ],
              },
              { path: 'courses', element: <CoursesPage /> },
              { path: 'courses/:id', element: <CourseDetailPage /> },
              { path: 'classes', element: <ClassesPage /> },
              { path: 'classes/:id', element: <ClassDetailPage /> },
              { path: 'sessions/:id', element: <SessionDetailPage /> },
              { path: 'myschedule', element: <MySchedulePage /> },
            ],
          },
          {
            path: 'finance',
            element: <ProtectedRoute roles={['admin', 'sale']} />,
            children: [
              { index: true, element: <Navigate to="/finance/invoices" replace /> },
              { path: 'invoices', element: <InvoicesPage /> },
              { path: 'payments', element: <PaymentsPage /> },
              { path: 'debts', element: <DebtsPage /> },
            ],
          },
          {
            path: 'ai',
            children: [
              { index: true, element: <Navigate to="/ai/predictions" replace /> },
              {
                element: <ProtectedRoute roles={['admin']} />,
                children: [
                  { path: 'models', element: <UnavailablePage /> },
                  { path: 'insights', element: <UnavailablePage /> },
                ],
              },
              {
                element: <ProtectedRoute roles={['admin', 'teacher']} />,
                children: [{ path: 'predictions', element: <AIPredictionsPage /> }],
              },
            ],
          },
          {
            path: 'settings',
            element: <ProtectedRoute roles={['admin']} />,
            children: [
              { index: true, element: <Navigate to="/settings/email" replace /> },
              { path: 'email', element: <EmailSettingsPage /> },
              { path: 'users', element: <UnavailablePage /> },
            ],
          },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
  ] },
]);
