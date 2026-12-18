import { useEffect, useState } from 'react';
const API = '/api/tasks';
export default function App() {
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState({ title:'', subject:'', priority:'Medium', dueDate:'' });
  const [filter, setFilter] = useState('all');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const q = filter === 'all' ? '' : `?completed=${filter === 'done'}`;
      const res = await fetch(API + q);
      if (!res.ok) throw new Error('Could not load tasks');
      setTasks(await res.json()); setError('');
    } catch (e) { setError(e.message); } finally { setLoading(false); }
  }
  useEffect(() => { load(); }, [filter]);

  async function addTask(e) {
    e.preventDefault();
    const res = await fetch(API, { method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ ...form, dueDate: form.dueDate || null }) });
    const data = await res.json();
    if (!res.ok) return setError(data.error || 'Could not add task');
    setForm({ title:'', subject:'', priority:'Medium', dueDate:'' }); load();
  }
  async function toggle(task) {
    await fetch(`${API}/${task._id}`, { method:'PUT', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ completed: !task.completed }) });
    load();
  }
  async function remove(id) { await fetch(`${API}/${id}`, { method:'DELETE' }); load(); }

  const done = tasks.filter(t => t.completed).length;
  return (
    <main>
      <h1>Study Task Tracker</h1>
      <p className="sub">Plan subjects, priorities and deadlines in one place. {done}/{tasks.length} shown tasks completed.</p>
      {error && <p className="error">{error}</p>}
      <form onSubmit={addTask}>
        <input placeholder="Task title *" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} required />
        <input placeholder="Subject *" value={form.subject} onChange={e=>setForm({...form,subject:e.target.value})} required />
        <select value={form.priority} onChange={e=>setForm({...form,priority:e.target.value})}>
          <option>Low</option><option>Medium</option><option>High</option>
        </select>
        <input type="date" value={form.dueDate} onChange={e=>setForm({...form,dueDate:e.target.value})} />
        <button>Add task</button>
      </form>
      <div className="filters">
        {['all','pending','done'].map(f => <button key={f} className={filter===f?'active':''} onClick={()=>setFilter(f)}>{f}</button>)}
      </div>
      {loading ? <p>Loading…</p> : tasks.length === 0 ? <p>No tasks yet. Add your first study task.</p> :
        <ul>{tasks.map(t => (
          <li key={t._id} className={t.completed ? 'done' : ''}>
            <label><input type="checkbox" checked={t.completed} onChange={()=>toggle(t)} />
            <strong>{t.title}</strong> <span>{t.subject} · {t.priority}{t.dueDate ? ` · due ${new Date(t.dueDate).toLocaleDateString()}` : ''}</span></label>
            <button onClick={()=>remove(t._id)}>Delete</button>
          </li>))}</ul>}
    </main>
  );
}
