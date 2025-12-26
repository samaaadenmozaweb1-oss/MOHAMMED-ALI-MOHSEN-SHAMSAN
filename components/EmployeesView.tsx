
import React, { useState } from 'react';
import { Plus, Edit, Trash2, User as UserIcon, Mail, Shield, MapPin } from 'lucide-react';
import { User, AppState, UserRole } from '../types';
import { TRANSLATIONS } from '../constants';

interface EmployeesViewProps {
  employees: User[];
  state: AppState;
  onAdd: (u: User) => void;
  onUpdate: (u: User) => void;
  onDelete: (id: string) => void;
}

const EmployeesView: React.FC<EmployeesViewProps> = ({ employees, state, onAdd, onUpdate, onDelete }) => {
  const t = TRANSLATIONS[state.language];
  const isAdmin = state.currentUser.role === UserRole.ADMIN;
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEmp, setEditingEmp] = useState<User | null>(null);
  const [formData, setFormData] = useState({ name: '', email: '', employeeId: '', jobTitle: '', location: '', role: UserRole.WORKER });

  const openModal = (emp?: User) => {
    if (emp) {
      setEditingEmp(emp);
      setFormData({ ...emp });
    } else {
      setEditingEmp(null);
      setFormData({ name: '', email: '', employeeId: '', jobTitle: '', location: '', role: UserRole.WORKER });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingEmp) {
      onUpdate({ ...editingEmp, ...formData });
    } else {
      onAdd({ id: 'u' + Math.random().toString(36).substr(2, 9), ...formData });
    }
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800">{t.users}</h2>
        {isAdmin && (
          <button 
            onClick={() => openModal()}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700"
          >
            <Plus size={20} /> إضافة موظف
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {employees.map(emp => (
          <div key={emp.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 space-y-4">
            <div className="flex justify-between items-start">
              <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center text-slate-500 border border-slate-200">
                <UserIcon size={24} />
              </div>
              {isAdmin && emp.id !== state.currentUser.id && (
                <div className="flex gap-2">
                  <button onClick={() => openModal(emp)} className="p-2 text-slate-400 hover:text-indigo-600"><Edit size={18} /></button>
                  <button onClick={() => onDelete(emp.id)} className="p-2 text-slate-400 hover:text-rose-600"><Trash2 size={18} /></button>
                </div>
              )}
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-800">{emp.name}</h3>
              <p className="text-xs text-indigo-600 font-bold uppercase tracking-widest">{emp.jobTitle}</p>
            </div>
            <div className="space-y-2 text-sm text-slate-500">
              <div className="flex items-center gap-2"><Mail size={14} /> {emp.email}</div>
              <div className="flex items-center gap-2"><Shield size={14} /> {emp.employeeId}</div>
              <div className="flex items-center gap-2"><MapPin size={14} /> {emp.location}</div>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form onSubmit={handleSubmit} className="bg-white w-full max-w-md rounded-2xl p-8 shadow-2xl space-y-4">
            <h3 className="text-xl font-bold">{editingEmp ? 'تعديل بيانات موظف' : 'إضافة موظف جديد'}</h3>
            <div className="space-y-3">
              <input required placeholder="الاسم الكامل" className="w-full p-3 border rounded-xl" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              <input required type="email" placeholder="البريد الإلكتروني" className="w-full p-3 border rounded-xl" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
              <input required placeholder="الرقم الوظيفي" className="w-full p-3 border rounded-xl" value={formData.employeeId} onChange={e => setFormData({...formData, employeeId: e.target.value})} />
              <input required placeholder="المسمى الوظيفي" className="w-full p-3 border rounded-xl" value={formData.jobTitle} onChange={e => setFormData({...formData, jobTitle: e.target.value})} />
              <input required placeholder="موقع العمل" className="w-full p-3 border rounded-xl" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} />
              <select className="w-full p-3 border rounded-xl" value={formData.role} onChange={e => setFormData({...formData, role: e.target.value as UserRole})}>
                <option value={UserRole.WORKER}>موظف / عامل</option>
                <option value={UserRole.SUPERVISOR}>مشرف</option>
                <option value={UserRole.ADMIN}>مدير نظام</option>
              </select>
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

export default EmployeesView;
