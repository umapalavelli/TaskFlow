import { useEffect, useMemo, useState } from 'react';
import { Activity, ArrowDownUp, CheckCircle2, CircleDashed, ClipboardList, Plus, Search, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../services/api.js';
import TaskCard from '../components/TaskCard.jsx';
import TaskModal from '../components/TaskModal.jsx';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [priority, setPriority] = useState('All');
  const [modal, setModal] = useState(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');

  const loadTasks = async () => {
    try { setError(''); const { data } = await api.get('/tasks'); setTasks(data.tasks); }
    catch (err) { setError(err.response?.data?.message || 'Could not load tasks.'); }
    finally { setLoading(false); }
  };
  useEffect(() => { loadTasks(); }, []);
  const stats = useMemo(() => ({
    total: tasks.length,
    progress: tasks.filter(t => t.status === 'In Progress').length,
    completed: tasks.filter(t => t.status === 'Completed').length,
    pending: tasks.filter(t => t.status === 'Pending').length
  }), [tasks]);
  const filtered = useMemo(() => tasks.filter(t => {
    const q = search.toLowerCase();
    return (!q || t.title.toLowerCase().includes(q) || (t.description || '').toLowerCase().includes(q))
      && (status === 'All' || t.status === status) && (priority === 'All' || t.priority === priority);
  }), [tasks, search, status, priority]);
  const notify = message => { setToast(message); window.setTimeout(() => setToast(''), 2600); };
  const saveTask = async form => {
    setSaving(true);
    try {
      if (modal?.task) await api.put(`/tasks/${modal.task._id}`, form);
      else await api.post('/tasks', form);
      setModal(null); await loadTasks(); notify(modal?.task ? 'Task updated' : 'Task created');
    } finally { setSaving(false); }
  };
  const deleteTask = async task => {
    if (!window.confirm(`Delete "${task.title}"? This cannot be undone.`)) return;
    try { await api.delete(`/tasks/${task._id}`); await loadTasks(); notify('Task deleted'); }
    catch (err) { setError(err.response?.data?.message || 'Could not delete task.'); }
  };
  const updateStatus = async (task, nextStatus) => {
    try { const { data } = await api.put(`/tasks/${task._id}`, { status: nextStatus }); setTasks(prev => prev.map(t => t._id === task._id ? data.task : t)); }
    catch (err) { setError(err.response?.data?.message || 'Could not update task.'); }
  };
  const today = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
  return <div className="app-shell"><aside className="sidebar"><div className="brand"><span className="brand-mark"><ClipboardList size={20}/></span>taskflow</div><div className="side-label">WORKSPACE</div><div className="nav-item active"><Activity size={17}/> Overview</div><div className="sidebar-bottom"><div className="avatar">{user?.name?.[0]?.toUpperCase() || 'U'}</div><div className="user-meta"><strong>{user?.name}</strong><span>{user?.email}</span></div><button className="logout-button" onClick={logout}>Log out</button></div></aside>
    <main className="main-content"><header className="topbar"><div className="breadcrumb">Workspace <span>/</span> Overview</div><div className="today-label">{today}</div></header><div className="page-content">
      <section className="welcome-row"><div><span className="eyebrow">YOUR PERSONAL WORKSPACE</span><h1>Good to see you, {user?.name?.split(' ')[0]} <span className="wave">✦</span></h1><p className="muted">Here's what's happening with your tasks today.</p></div><button className="button button-primary" onClick={() => setModal({ task: null })}><Plus size={17}/> New task</button></section>
      <section className="stats-grid"><Stat icon={<ClipboardList/>} label="Total tasks" value={stats.total} detail="Across your workspace" tone="violet"/><Stat icon={<CircleDashed/>} label="In progress" value={stats.progress} detail="Work underway" tone="blue"/><Stat icon={<CheckCircle2/>} label="Completed" value={stats.completed} detail="Nicely done" tone="green"/><Stat icon={<Sparkles/>} label="Pending" value={stats.pending} detail="Ready when you are" tone="amber"/></section>
      <section className="tasks-section"><div className="section-heading"><div><span className="eyebrow">STAY ON TRACK</span><h2>Your tasks <span className="count-pill">{filtered.length}</span></h2></div><div className="sort-hint"><ArrowDownUp size={15}/> Recently added</div></div>
        <div className="filters"><div className="search-box"><Search size={17}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search tasks..."/></div><select value={status} onChange={e => setStatus(e.target.value)} aria-label="Filter by status"><option>All</option><option>Pending</option><option>In Progress</option><option>Completed</option></select><select value={priority} onChange={e => setPriority(e.target.value)} aria-label="Filter by priority"><option>All</option><option>Low</option><option>Medium</option><option>High</option></select></div>
        {error && <div className="alert-error">{error}<button onClick={() => setError('')}>Dismiss</button></div>}
        {loading ? <div className="empty-state">Loading your tasks...</div> : filtered.length ? <div className="task-grid">{filtered.map(task => <TaskCard key={task._id} task={task} onEdit={task => setModal({ task })} onDelete={deleteTask} onStatus={updateStatus}/>)}</div> : <div className="empty-state"><div className="empty-icon"><ClipboardList size={25}/></div><h3>{tasks.length ? 'No matching tasks' : 'Your workspace is a blank canvas'}</h3><p>{tasks.length ? 'Try changing your search or filters.' : 'Create your first task and turn a plan into progress.'}</p>{!tasks.length && <button className="button button-primary" onClick={() => setModal({ task: null })}><Plus size={16}/> Create your first task</button>}</div>}
      </section><footer className="page-footer">Small steps add up. Keep going.</footer></div></main>
    {modal && <TaskModal task={modal.task} onClose={() => setModal(null)} onSave={saveTask} saving={saving}/>}
    {toast && <div className="toast">{toast}</div>}</div>;
}
function Stat({ icon, label, value, detail, tone }) { return <article className="stat-card"><div className={`stat-icon ${tone}`}>{icon}</div><div className="stat-label">{label}</div><div className="stat-value">{value}</div><div className="stat-detail">{detail}</div></article>; }
