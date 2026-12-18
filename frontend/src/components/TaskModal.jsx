import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

const blank = { title: '', description: '', status: 'Pending', priority: 'Medium', dueDate: '' };
export default function TaskModal({ task, onClose, onSave, saving }) {
  const [form, setForm] = useState(blank);
  const [error, setError] = useState('');
  useEffect(() => {
    setForm(task ? { ...task, dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '' } : blank);
  }, [task]);
  const change = e => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  const submit = async e => {
    e.preventDefault(); setError('');
    if (!form.title.trim()) return setError('Please enter a task title.');
    try { await onSave({ ...form, dueDate: form.dueDate || null }); }
    catch (err) { setError(err.response?.data?.message || 'Could not save task.'); }
  };
  return <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && onClose()}>
    <section className="modal">
      <div className="modal-heading"><div><span className="eyebrow">{task ? 'UPDATE TASK' : 'NEW ITEM'}</span><h2>{task ? 'Edit task' : 'Create a task'}</h2></div><button className="icon-button" onClick={onClose} aria-label="Close"><X size={20}/></button></div>
      <form onSubmit={submit} className="task-form">
        <label>Task title<input name="title" value={form.title} onChange={change} maxLength="120" placeholder="e.g. Prepare project presentation" required autoFocus /></label>
        <label>Description<textarea name="description" value={form.description} onChange={change} rows="3" maxLength="1000" placeholder="Add a few details..." /></label>
        <div className="form-grid">
          <label>Status<select name="status" value={form.status} onChange={change}><option>Pending</option><option>In Progress</option><option>Completed</option></select></label>
          <label>Priority<select name="priority" value={form.priority} onChange={change}><option>Low</option><option>Medium</option><option>High</option></select></label>
        </div>
        <label>Due date<input type="date" name="dueDate" value={form.dueDate} onChange={change}/></label>
        {error && <p className="form-error">{error}</p>}
        <div className="modal-actions"><button type="button" className="button button-quiet" onClick={onClose}>Cancel</button><button className="button button-primary" disabled={saving}>{saving ? 'Saving...' : task ? 'Save changes' : 'Create task'}</button></div>
      </form>
    </section>
  </div>;
}
