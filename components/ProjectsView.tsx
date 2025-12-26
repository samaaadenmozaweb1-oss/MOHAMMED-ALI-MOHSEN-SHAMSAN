
import React, { useState } from 'react';
import { Plus, Edit, Trash2, Calendar, Briefcase, Search } from 'lucide-react';
import { Project, AppState, UserRole } from '../types';
import { TRANSLATIONS } from '../constants';

interface ProjectsViewProps {
  projects: Project[];
  state: AppState;
  onAdd: (p: Project) => void;
  onUpdate: (p: Project) => void;
  onDelete: (id: string) => void;
}

const ProjectsView: React.FC<ProjectsViewProps> = ({ projects, state, onAdd, onUpdate, onDelete }) => {
  const t = TRANSLATIONS[state.language];
  const isSupervisor = state.currentUser.role === UserRole.ADMIN || state.currentUser.role === UserRole.SUPERVISOR;
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [formData, setFormData] = useState({ name: '', description: '', startDate: '', endDate: '' });

  const openModal = (project?: Project) => {
    if (project) {
      setEditingProject(project);
      setFormData({ name: project.name, description: project.description, startDate: project.startDate, endDate: project.endDate });
    } else {
      setEditingProject(null);
      setFormData({ name: '', description: '', startDate: '', endDate: '' });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingProject) {
      onUpdate({ ...editingProject, ...formData });
    } else {
      onAdd({ id: 'p' + Math.random().toString(36).substr(2, 9), ...formData, managerId: state.currentUser.id });
    }
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800">{t.projects}</h2>
        {isSupervisor && (
          <button 
            onClick={() => openModal()}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700"
          >
            <Plus size={20} /> {state.language === 'ar' ? 'إضافة مشروع' : 'Add Project'}
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.map(project => (
          <div key={project.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 space-y-4 hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start">
              <div className="p-3 bg-indigo-50 rounded-xl text-indigo-600">
                <Briefcase size={24} />
              </div>
              {isSupervisor && (
                <div className="flex gap-2">
                  <button onClick={() => openModal(project)} className="p-2 text-slate-400 hover:text-indigo-600"><Edit size={18} /></button>
                  <button onClick={() => onDelete(project.id)} className="p-2 text-slate-400 hover:text-rose-600"><Trash2 size={18} /></button>
                </div>
              )}
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-800">{project.name}</h3>
              <p className="text-sm text-slate-500 line-clamp-2 mt-1">{project.description}</p>
            </div>
            <div className="pt-4 border-t border-slate-50 flex items-center justify-between text-xs font-medium text-slate-400">
              <div className="flex items-center gap-1"><Calendar size={14} /> {project.startDate}</div>
              <span>إلى</span>
              <div className="flex items-center gap-1"><Calendar size={14} /> {project.endDate}</div>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form onSubmit={handleSubmit} className="bg-white w-full max-w-md rounded-2xl p-8 shadow-2xl space-y-4">
            <h3 className="text-xl font-bold">{editingProject ? 'تعديل مشروع' : 'إضافة مشروع جديد'}</h3>
            <div className="space-y-4">
              <input 
                required placeholder="اسم المشروع" 
                className="w-full p-3 border rounded-xl"
                value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}
              />
              <textarea 
                required placeholder="وصف المشروع" 
                className="w-full p-3 border rounded-xl"
                value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}
              />
              <div className="grid grid-cols-2 gap-4">
                <input 
                  type="date" required 
                  className="w-full p-3 border rounded-xl"
                  value={formData.startDate} onChange={e => setFormData({...formData, startDate: e.target.value})}
                />
                <input 
                  type="date" required 
                  className="w-full p-3 border rounded-xl"
                  value={formData.endDate} onChange={e => setFormData({...formData, endDate: e.target.value})}
                />
              </div>
            </div>
            <div className="flex gap-3 pt-4">
              <button type="submit" className="flex-1 bg-indigo-600 text-white py-3 rounded-xl font-bold">حفظ</button>
              <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 bg-slate-100 text-slate-600 py-3 rounded-xl font-bold">إلغاء</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default ProjectsView;
