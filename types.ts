
export enum UserRole {
  ADMIN = 'ADMIN',
  SUPERVISOR = 'SUPERVISOR',
  WORKER = 'WORKER'
}

export enum TaskStatus {
  NOT_STARTED = 'NOT_STARTED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  REJECTED = 'REJECTED'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  employeeId: string;
  jobTitle: string;
  location: string;
  avatar?: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  managerId: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  projectId: string;
  assignedTo: string; // User ID
  supervisorId: string;
  assignedDate: string;
  deadline: string;
  status: TaskStatus;
  completionPercentage: number;
  timeSpent: number; // In hours
  supervisorNotes?: string;
  lastUpdated: string; // ISO String for line chart tracking
}

export interface AppState {
  currentUser: User;
  language: 'en' | 'ar';
}
