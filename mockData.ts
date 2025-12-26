
import { User, UserRole, Project, Task, TaskStatus } from './types';

export const MOCK_PROJECTS: Project[] = [
  {
    id: 'p1',
    name: 'توسعة مركز البيانات',
    description: 'مشروع تمديد البنية التحتية لمركز البيانات الرئيسي.',
    startDate: '2024-01-01',
    endDate: '2024-12-31',
    managerId: 'u1'
  },
  {
    id: 'p2',
    name: 'تحديث الأنظمة الأمنية',
    description: 'تثبيت وتحديث كاميرات المراقبة والأنظمة السحابية.',
    startDate: '2024-03-01',
    endDate: '2024-06-30',
    managerId: 'u2'
  }
];

export const MOCK_USERS: User[] = [
  { 
    id: 'u1', 
    name: 'MOHAMMED SHAMSAN', 
    email: 'mohammed@enterprise.com', 
    role: UserRole.ADMIN, 
    employeeId: 'ADM-001', 
    jobTitle: 'Operations Director', 
    location: 'Headquarters' 
  },
  { 
    id: 'u2', 
    name: 'Sarah Wilson', 
    email: 'sarah@enterprise.com', 
    role: UserRole.SUPERVISOR, 
    employeeId: 'SUP-012', 
    jobTitle: 'Site Supervisor', 
    location: 'North Zone' 
  },
  { 
    id: 'u3', 
    name: 'John Doe', 
    email: 'john@enterprise.com', 
    role: UserRole.WORKER, 
    employeeId: 'EMP-442', 
    jobTitle: 'Network Engineer', 
    location: 'Data Center B' 
  },
  { 
    id: 'u4', 
    name: 'Maria Garcia', 
    email: 'maria@enterprise.com', 
    role: UserRole.WORKER, 
    employeeId: 'EMP-443', 
    jobTitle: 'System Architect', 
    location: 'Headquarters' 
  },
];

const today = new Date().toISOString().split('T')[0];

export const MOCK_TASKS: Task[] = [
  {
    id: 't1',
    title: 'تركيب حاملات السيرفرات',
    description: 'تجهيز وتركيب 3 حاملات سيرفرات جديدة في الصف 4.',
    projectId: 'p1',
    assignedTo: 'u3',
    supervisorId: 'u2',
    assignedDate: today,
    deadline: today,
    status: TaskStatus.IN_PROGRESS,
    completionPercentage: 75,
    timeSpent: 4.5,
    supervisorNotes: 'العمل يسير بشكل جيد، بدأت عملية التمديد.',
    lastUpdated: new Date().toISOString()
  },
  {
    id: 't2',
    title: 'تدقيق الامتثال الأسبوعي',
    description: 'التحقق من البروتوكولات الأمنية وتسجيل الدخول.',
    projectId: 'p2',
    assignedTo: 'u4',
    supervisorId: 'u2',
    assignedDate: today,
    deadline: today,
    status: TaskStatus.COMPLETED,
    completionPercentage: 100,
    timeSpent: 2.0,
    lastUpdated: new Date(new Date().getTime() - 3600000 * 2).toISOString()
  }
];
