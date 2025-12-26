
import React, { useState, useEffect } from 'react';
import { AppState, UserRole, Task, Project, User } from './types';
import { MOCK_USERS, MOCK_TASKS, MOCK_PROJECTS } from './mockData';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import TasksView from './components/TasksView';
import ReportsView from './components/ReportsView';
import ProjectsView from './components/ProjectsView';
import EmployeesView from './components/EmployeesView';
import SystemView from './components/SystemView';

const STORAGE_KEYS = {
  TASKS: 'protrack_tasks',
  PROJECTS: 'protrack_projects',
  USERS: 'protrack_users',
  SETTINGS: 'protrack_settings'
};

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(() => {
    const savedSettings = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    return savedSettings ? JSON.parse(savedSettings) : {
      currentUser: MOCK_USERS[0], 
      language: 'ar',
    };
  });

  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.TASKS);
    return saved ? JSON.parse(saved) : MOCK_TASKS;
  });

  const [projects, setProjects] = useState<Project[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.PROJECTS);
    return saved ? JSON.parse(saved) : MOCK_PROJECTS;
  });

  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.USERS);
    return saved ? JSON.parse(saved) : MOCK_USERS;
  });

  const [activeView, setActiveView] = useState('dashboard');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(projects));
  }, [projects]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(state));
  }, [state]);

  const handleLanguageToggle = () => {
    setState(prev => ({
      ...prev,
      language: prev.language === 'en' ? 'ar' : 'en'
    }));
  };

  const handleRoleChange = (role: UserRole) => {
    const user = users.find(u => u.role === role) || users[0];
    setState(prev => ({ ...prev, currentUser: user }));
    setActiveView('dashboard');
  };

  const handleUpdateTask = (updatedTask: Task) => {
    setTasks(prev => prev.map(t => t.id === updatedTask.id ? { ...updatedTask, lastUpdated: new Date().toISOString() } : t));
  };

  const handleAddTask = (task: Task) => {
    setTasks(prev => [task, ...prev]);
  };

  const handleDeleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const handleAddProject = (p: Project) => {
    setProjects(prev => [p, ...prev]);
  };

  const handleUpdateProject = (p: Project) => {
    setProjects(prev => prev.map(item => item.id === p.id ? p : item));
  };

  const handleDeleteProject = (id: string) => {
    setProjects(prev => prev.filter(p => p.id !== id));
  };

  const handleAddUser = (u: User) => {
    setUsers(prev => [u, ...prev]);
  };

  const handleUpdateUser = (u: User) => {
    setUsers(prev => prev.map(item => item.id === u.id ? u : item));
  };

  const handleDeleteUser = (id: string) => {
    setUsers(prev => prev.filter(u => u.id !== id));
  };

  const exportBackup = () => {
    const data = { tasks, projects, users, timestamp: new Date().toISOString() };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `protrack_backup_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
  };

  const importBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        if (data.tasks && data.projects && data.users) {
          setTasks(data.tasks);
          setProjects(data.projects);
          setUsers(data.users);
          alert('تم استعادة البيانات وحفظها بنجاح في النظام');
        }
      } catch (err) {
        alert('فشل في قراءة ملف النسخة الاحتياطية. يرجى التأكد من صحة الملف.');
      }
    };
    reader.readAsText(file);
  };

  const renderView = () => {
    switch (activeView) {
      case 'dashboard': return <Dashboard tasks={tasks} users={users} state={state} />;
      case 'tasks': return <TasksView tasks={tasks} projects={projects} users={users} state={state} onUpdateTask={handleUpdateTask} onAddTask={handleAddTask} onDeleteTask={handleDeleteTask} />;
      case 'projects': return <ProjectsView projects={projects} state={state} onAdd={handleAddProject} onUpdate={handleUpdateProject} onDelete={handleDeleteProject} />;
      case 'users': return <EmployeesView employees={users} state={state} onAdd={handleAddUser} onUpdate={handleUpdateUser} onDelete={handleDeleteUser} />;
      case 'reports': return <ReportsView tasks={tasks} users={users} state={state} />;
      case 'locations': return <SystemView state={state} onExport={exportBackup} onImport={importBackup} />;
      default: return <Dashboard tasks={tasks} users={users} state={state} />;
    }
  };

  return (
    <Layout 
      state={state} 
      onLanguageToggle={handleLanguageToggle}
      onRoleChange={handleRoleChange}
      activeView={activeView}
      setActiveView={setActiveView}
    >
      {renderView()}
    </Layout>
  );
};

export default App;
