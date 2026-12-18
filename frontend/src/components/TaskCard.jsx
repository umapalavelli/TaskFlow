import { CalendarDays, Check, Pencil, Trash2 } from 'lucide-react';
export default function TaskCard({ task, onEdit, onDelete, onStatus }) {
  const due = task.dueDate ? new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : 'No due date';
  return <article className={`task-card ${task.status === 'Completed' ? 'is-complete' : ''}`}>
    <div className="task-card-top"><span className={`priority priority-${task.priority.toLowerCase()}`}>{task.priority} priority</span><div className="task-actions"><button className="icon-button small" title="Edit task" onClick={() => onEdit(task)}><Pencil size={15}/></button><button className="icon-button small danger-hover" title="Delete task" onClick={() => onDelete(task)}><Trash2 size={15}/></button></div></div>
    <h3>{task.title}</h3>{task.description && <p className="task-description">{task.description}</p>}
    <div className="task-card-bottom"><span className="due-date"><CalendarDays size={14}/>{due}</span><select aria-label={`Status for ${task.title}`} className={`status-select status-${task.status.toLowerCase().replace(' ', '-')}`} value={task.status} onChange={e => onStatus(task, e.target.value)}><option>Pending</option><option>In Progress</option><option>Completed</option></select></div>
  </article>;
}
