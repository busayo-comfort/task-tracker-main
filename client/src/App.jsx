import { useState, useEffect } from "react";

const PRIORITY_ORDER = { high: 3, medium: 2, low: 1 };
const PRIORITY_LABEL = { high: "↑ High", medium: "— Medium", low: "↓ Low" };

const SORTS = {
  newest: (a, b) => b.id - a.id,
  oldest: (a, b) => a.id - b.id,
  priority: (a, b) => PRIORITY_ORDER[b.priority] - PRIORITY_ORDER[a.priority],
  due: (a, b) => (a.due_date || "9999").localeCompare(b.due_date || "9999"),
};

// Today's date as YYYY-MM-DD in the user's local time zone.
const todayISO = () => new Date().toLocaleDateString("en-CA");
const isOverdue = (t) => !t.done && !!t.due_date && t.due_date < todayISO();

async function api(url, options = {}) {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.error || `Request failed (${res.status})`);
  return data;
}

const PencilIcon = () => (
  <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
  </svg>
);

const TrashIcon = () => (
  <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 6h18" />
    <path d="M8 6V4h8v2" />
    <path d="M19 6l-1 14H6L5 6" />
  </svg>
);

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState("medium");
  const [dueDate, setDueDate] = useState("");
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api("/api/tasks").then(setTasks).catch((err) => setError(err.message));
  }, []);

  async function addTask(e) {
    e.preventDefault();
    if (!title.trim()) return;
    try {
      const task = await api("/api/tasks", {
        method: "POST",
        body: JSON.stringify({ title, priority, due_date: dueDate }),
      });
      setTasks((prev) => [task, ...prev]);
      setTitle("");
      setPriority("medium");
      setDueDate("");
    } catch (err) {
      setError(err.message);
    }
  }

  async function updateTask(t, fields) {
    try {
      const updated = await api(`/api/tasks/${t.id}`, {
        method: "PUT",
        body: JSON.stringify({ ...t, ...fields }),
      });
      setTasks((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  }

  async function saveEdit(t) {
    if (!editTitle.trim()) return;
    if (await updateTask(t, { title: editTitle.trim() })) setEditingId(null);
  }

  async function deleteTask(id) {
    try {
      await api(`/api/tasks/${id}`, { method: "DELETE" });
      setTasks((prev) => prev.filter((x) => x.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  const total = tasks.length;
  const doneCount = tasks.filter((t) => t.done).length;
  const activeCount = total - doneCount;

  const visible = tasks
    .filter((t) => filter === "all" || (filter === "active" ? !t.done : t.done))
    .filter((t) => (t.title || "").toLowerCase().includes(search.trim().toLowerCase()))
    .sort(SORTS[sort]);

  return (
    <div className="container">
      <h1 className="title">Weekly Task Queue</h1>
      <p className="subtitle">
        {total} total · <strong>{activeCount} left</strong> · {doneCount} completed
      </p>

      {error && (
        <div className="error" role="alert" onClick={() => setError("")}>
          {error} (click to dismiss)
        </div>
      )}

      <form className="card task-form" onSubmit={addTask}>
        <input
          className="input input-task"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="What needs to be done?"
          required
        />
        <select className="select" value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option value="low">Low priority</option>
          <option value="medium">Medium priority</option>
          <option value="high">High priority</option>
        </select>
        <input className="input" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        <button className="btn btn-primary" type="submit">+ Add Task</button>
      </form>

      <div className="filter-bar">
        <div className="filter-group">
          {[
            ["all", "All", total],
            ["active", "Active", activeCount],
            ["done", "Done", doneCount],
          ].map(([key, label, count]) => (
            <button
              key={key}
              className={`filter-btn ${filter === key ? "active" : ""}`}
              onClick={() => setFilter(key)}
            >
              {label} ({count})
            </button>
          ))}
        </div>

        <div className="toolbar-right">
          <input
            className="input search"
            placeholder="Search tasks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select className="select" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="newest">Sort: Newest</option>
            <option value="oldest">Sort: Oldest</option>
            <option value="priority">Sort: Priority</option>
            <option value="due">Sort: Due date</option>
          </select>
        </div>
      </div>

      <div className="card table-card">
        <table className="task-table">
          <thead>
            <tr>
              <th className="col-done">Done</th>
              <th>Task</th>
              <th>Priority</th>
              <th>Due</th>
              <th className="col-actions">Actions</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((t) => (
              <tr key={t.id}>
                <td>
                  <input
                    type="checkbox"
                    className="checkbox"
                    checked={!!t.done}
                    onChange={() => updateTask(t, { done: !t.done })}
                  />
                </td>
                <td className={t.done ? "task-done" : ""}>
                  {editingId === t.id ? (
                    <div className="edit-box">
                      <input
                        className="input"
                        value={editTitle}
                        autoFocus
                        onChange={(e) => setEditTitle(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") saveEdit(t);
                          if (e.key === "Escape") setEditingId(null);
                        }}
                      />
                      <button className="btn btn-primary btn-small" onClick={() => saveEdit(t)}>Save</button>
                      <button className="btn btn-secondary" onClick={() => setEditingId(null)}>Cancel</button>
                    </div>
                  ) : (
                    t.title
                  )}
                </td>
                <td>
                  <span className={`badge badge-${t.priority}`}>{PRIORITY_LABEL[t.priority]}</span>
                </td>
                <td>
                  {t.due_date ? (
                    <span className="due-date">
                      {t.due_date}
                      {isOverdue(t) && <span className="overdue"> · Overdue</span>}
                    </span>
                  ) : (
                    <span className="due-date">No due date</span>
                  )}
                </td>
                <td className="col-actions">
                  <div className="actions">
                    <button className="btn btn-secondary" onClick={() => { setEditingId(t.id); setEditTitle(t.title || ""); }}>
                      <PencilIcon /> Edit
                    </button>
                    <button className="btn btn-delete" onClick={() => deleteTask(t.id)}>
                      <TrashIcon /> Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {visible.length === 0 && <p className="empty">No tasks here.</p>}
      </div>
    </div>
  );
}