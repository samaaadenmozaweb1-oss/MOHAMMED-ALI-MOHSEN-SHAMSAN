
import React, { useState } from 'react';
import { 
  Plus, Search, Filter, MoreVertical, CheckCircle, Clock, AlertTriangle,
  FileText, Camera, MapPin, User as UserIcon, Edit, Trash2
} from 'lucide-react';
import { Task, TaskStatus, AppState, UserRole, Project, User } from '../types';
import { TRANSLATIONS } from '../constants';

interface TasksViewProps {
  tasks: Task[];
  projects: Project[];
  users: User[];
  state: AppState;
  onUpdateTask: (updatedTask: Task) => void;
  onAddTask: (task: Task) => void;
  onDeleteTask: (id: string) => void;
}

const TasksView: React.FC<TasksViewProps> = ({ tasks, projects, users, state, onUpdateTask, onAddTask, onDeleteTask }) => {
  const t = TRANSLATIONS[state.language];
  const { currentUser } = state;
  const isSupervisor = currentUser.role === UserRole.SUPERVISOR || currentUser.role === UserRole.ADMIN;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [formData, setFormData] = useState({ title: '', description: '', projectId: '', assignedTo: '', deadline: '', status: TaskStatus.NOT_STARTED, completionPercentage: 0 });

  const filteredTasks = currentUser.role === UserRole.WORKER 
    ? tasks.filter(task => task.assignedTo === currentUser.id)
    : tasks;

  const getStatusColor = (task: Task) => {
    if (task.status === TaskStatus.COMPLETED || task.completionPercentage >= 100) return 'bg-emerald-100 text-emerald-700 border-emerald-200';
    switch (task.status) {
      case TaskStatus.IN_PROGRESS: return 'bg-indigo-100 text-indigo-700 border-indigo-200';
      case TaskStatus.NOT_STARTED: return 'bg-rose-100 text-rose-700 border-rose-200';
      case TaskStatus.REJECTED: return 'bg-rose-100 text-rose-700 border-rose-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const getHexColor = (task: Task) => {
    if (task.status === TaskStatus.COMPLETED || task.completionPercentage >= 100) return '#10b981';
    if (task.status === TaskStatus.IN_PROGRESS) return '#6366f1';
    if (task.status === TaskStatus.NOT_STARTED) return '#f43f5e';
    return '#f43f5e';
  };

  const getEmployeeName = (userId: string) => users.find(u => u.id === userId)?.name || "Unknown";

  const openModal = (task?: Task) => {
    if (task) {
      setEditingTask(task);
      setFormData({ ...task });
    } else {
      setEditingTask(null);
      setFormData({ 
        title: '', 
        description: '', 
        projectId: projects[0]?.id || '', 
        assignedTo: users.find(u => u.role === UserRole.WORKER)?.id || '', 
        deadline: new Date().toISOString().split('T')[0], 
        status: TaskStatus.NOT_STARTED,
        completionPercentage: 0
      });
    }
    setIsModalOpen(true);
  };

  const handleQuickProgress = (task: Task) => {
    const newPercentage = Math.min(100, task.completionPercentage + 10);
    const newStatus = newPercentage === 100 ? TaskStatus.COMPLETED : TaskStatus.IN_PROGRESS;
    onUpdateTask({
      ...task,
      completionPercentage: newPercentage,
      status: newStatus,
      lastUpdated: new Date().toISOString()
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    let finalStatus = formData.status;
    let finalPercentage = formData.completionPercentage;

    // القواعد المطلوبة: تصفير أو إكمال الروقرس بناء على الحالة
    if (finalStatus === TaskStatus.NOT_STARTED) {
      finalPercentage = 0;
    } else if (finalStatus === TaskStatus.COMPLETED) {
      finalPercentage = 100;
    } else if (finalPercentage >= 100) {
      finalStatus = TaskStatus.COMPLETED;
    } else if (finalPercentage > 0 && finalStatus === TaskStatus.NOT_STARTED) {
      finalStatus = TaskStatus.IN_PROGRESS;
    }

    if (editingTask) {
      onUpdateTask({ ...editingTask, ...formData, status: finalStatus, completionPercentage: finalPercentage, lastUpdated: new Date().toISOString() });
    } else {
      onAddTask({ 
        id: 't' + Math.random().toString(36).substr(2, 9), 
        ...formData,
        status: finalStatus,
        completionPercentage: finalPercentage,
        assignedDate: new Date().toISOString().split('T')[0],
        timeSpent: 0,
        supervisorId: currentUser.id,
        lastUpdated: new Date().toISOString()
      });
    }
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <div className="relative flex-1 max-w-md w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input type="text" placeholder={t.search} className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none" />
        </div>
        {isSupervisor && (
          <button onClick={() => openModal()} className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl flex items-center gap-2 text-sm font-bold shadow-lg shadow-indigo-600/20">
            <Plus size={18} /> {state.language === 'ar' ? 'إضافة مهمة' : 'Add Task'}
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6">
        {filteredTasks.map((task) => (
          <div key={task.id} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h4 className="text-xl font-bold text-slate-800">{task.title}</h4>
                <p className="text-slate-500 text-sm mt-1">{task.description}</p>
              </div>
              <div className="flex gap-2">
                <span className={`px-3 py-1 rounded-lg text-[10px] font-bold border ${getStatusColor(task)}`}>
                  {(task.status === TaskStatus.COMPLETED || task.completionPercentage >= 100) ? t.completed : (t[task.status.toLowerCase().replace('_', '') as keyof typeof t] || task.status)}
                </span>
                {isSupervisor && (
                  <>
                    <button onClick={() => openModal(task)} className="p-2 text-slate-400 hover:text-indigo-600"><Edit size={18}/></button>
                    <button onClick={() => onDeleteTask(task.id)} className="p-2 text-slate-400 hover:text-rose-600"><Trash2 size={18}/></button>
                  </>
                )}
              </div>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 py-4 border-t border-slate-50">
              <div><p className="text-[10px] text-slate-400 font-bold uppercase">{t.assignedTo}</p><p className="text-sm font-bold">{getEmployeeName(task.assignedTo)}</p></div>
              <div><p className="text-[10px] text-slate-400 font-bold uppercase">{t.deadline}</p><p className="text-sm font-bold">{task.deadline}</p></div>
              <div><p className="text-[10px] text-slate-400 font-bold uppercase">{t.percentage}</p><p className="text-sm font-bold">{task.completionPercentage}%</p></div>
              <div>
                <button 
                  onClick={() => handleQuickProgress(task)}
                  disabled={task.completionPercentage >= 100}
                  className="w-full py-1.5 bg-indigo-50 text-indigo-600 rounded-lg text-xs font-bold disabled:opacity-50 hover:bg-indigo-600 hover:text-white transition-colors"
                >
                  +10% إنجاز
                </button>
              </div>
            </div>
            <div className="w-full bg-slate-100 h-1.5 rounded-full mt-2 overflow-hidden shadow-inner">
               <div className="h-full transition-all duration-500" style={{ width: `${task.completionPercentage}%`, backgroundColor: getHexColor(task) }} />
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form onSubmit={handleSubmit} className="bg-white w-full max-w-lg rounded-2xl p-8 shadow-2xl space-y-4 text-right" dir="rtl">
            <h3 className="text-xl font-bold">{editingTask ? 'تعديل المهمة' : 'إنشاء مهمة جديدة'}</h3>
            <div className="space-y-4">
              <input required placeholder="عنوان المهمة" className="w-full p-3 border rounded-xl" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
              <textarea placeholder="الوصف" className="w-full p-3 border rounded-xl" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
              <div className="grid grid-cols-2 gap-4">
                <select required className="w-full p-3 border rounded-xl" value={formData.assignedTo} onChange={e => setFormData({...formData, assignedTo: e.target.value})}>
                  <option value="">تعيين إلى</option>
                  {users.filter(u => u.role === UserRole.WORKER).map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                </select>
                <input type="number" min="0" max="100" placeholder="نسبة الإنجاز" className="w-full p-3 border rounded-xl" value={formData.completionPercentage} onChange={e => setFormData({...formData, completionPercentage: parseInt(e.target.value) || 0})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <input type="date" required className="w-full p-3 border rounded-xl" value={formData.deadline} onChange={e => setFormData({...formData, deadline: e.target.value})} />
                <select className="w-full p-3 border rounded-xl" value={formData.status} onChange={e => setFormData({...formData, status: e.target.value as TaskStatus})}>
                  <option value={TaskStatus.NOT_STARTED}>لم تبدأ</option>
                  <option value={TaskStatus.IN_PROGRESS}>قيد التنفيذ</option>
                  <option value={TaskStatus.COMPLETED}>مكتملة</option>
                </select>
              </div>
              <p className="text-[10px] text-slate-400 italic">ملاحظة: عند اختيار "لم تبدأ" ستصبح النسبة تلقائياً 0%، وعند "مكتملة" تصبح 100%.</p>
            </div>
            <div className="flex gap-3 pt-4">
              <button type="submit" className="flex-1 bg-indigo-600 text-white py-3 rounded-xl font-bold shadow-lg shadow-indigo-600/20">حفظ المهمة</button>
              <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 bg-slate-100 text-slate-600 py-3 rounded-xl font-bold">إلغاء</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default TasksView;
