import { useEffect, useState } from 'react'
import { LogOut, Plus, Trash2 } from 'lucide-react'
import { supabase } from './supabase'

const STATUSES = { idea: 'Idea', in_progress: 'In progress', paused: 'Paused', done: 'Done' }
const STATUS_STYLE = {
  idea: 'bg-sky-500/15 text-sky-300',
  in_progress: 'bg-emerald-500/15 text-emerald-300',
  paused: 'bg-amber-500/15 text-amber-300',
  done: 'bg-zinc-500/15 text-zinc-400',
}
const STARTERS = [
  { name: 'Friendly Frog Fighter (Roblox)', status: 'in_progress' },
  { name: 'New game concept', status: 'idea' },
  { name: 'Animation channels (3)', status: 'idea' },
  { name: 'Friendly Frog Fighter socials', status: 'idea' },
  { name: 'Asset creation site', status: 'idea' },
]

export default function Dashboard({ user }) {
  const [projects, setProjects] = useState(null) // null = loading
  const [tasks, setTasks] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [error, setError] = useState('')

  async function load() {
    const [p, t] = await Promise.all([
      supabase.from('hub_projects').select('*').order('created_at'),
      supabase.from('hub_tasks').select('*').order('created_at'),
    ])
    if (p.error || t.error) return setError((p.error || t.error).message)
    setProjects(p.data)
    setTasks(t.data)
    setSelectedId((id) => id ?? p.data[0]?.id ?? null)
  }

  useEffect(() => {
    load()
  }, [])

  // Writes update the screen first; if Supabase refuses, show why and reload the real data.
  async function run(query) {
    const { data, error: err } = await query
    if (err) {
      setError(err.message)
      load()
      return null
    }
    setError('')
    return data
  }

  async function addProjects(rows) {
    const data = await run(supabase.from('hub_projects').insert(rows).select())
    if (data) {
      setProjects((ps) => [...ps, ...data])
      setSelectedId(data[0].id)
    }
  }
  function updateProject(id, patch) {
    setProjects((ps) => ps.map((p) => (p.id === id ? { ...p, ...patch } : p)))
    run(supabase.from('hub_projects').update(patch).eq('id', id))
  }
  function deleteProject(p) {
    if (!confirm(`Delete "${p.name}" and all its tasks?`)) return
    setProjects((ps) => ps.filter((x) => x.id !== p.id))
    setTasks((ts) => ts.filter((t) => t.project_id !== p.id))
    setSelectedId(null)
    run(supabase.from('hub_projects').delete().eq('id', p.id))
  }

  const taskActions = {
    onUpdate(id, patch) {
      setTasks((ts) => ts.map((t) => (t.id === id ? { ...t, ...patch } : t)))
      run(supabase.from('hub_tasks').update(patch).eq('id', id))
    },
    onDelete(id) {
      setTasks((ts) => ts.filter((t) => t.id !== id))
      run(supabase.from('hub_tasks').delete().eq('id', id))
    },
  }
  async function addTask(projectId, title) {
    const data = await run(supabase.from('hub_tasks').insert({ project_id: projectId, title }).select().single())
    if (data) setTasks((ts) => [...ts, data])
  }

  const selected = projects?.find((p) => p.id === selectedId)
  const openCount = (id) => tasks.filter((t) => t.project_id === id && !t.done).length

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6">
      <header className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">🐸 ProjectHub</h1>
        <div className="flex items-center gap-2 text-sm text-zinc-400">
          <span className="hidden sm:inline">{user.email}</span>
          <button className="btn-ghost" onClick={() => supabase.auth.signOut()}>
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
      </header>

      {error && <p className="rounded-md border border-rose-800 bg-rose-950/50 p-3 text-sm text-rose-300">{error}</p>}

      {projects === null ? (
        !error && <p className="text-zinc-500">Loading…</p>
      ) : (
        <>
          <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((p) => (
              <button
                key={p.id}
                onClick={() => setSelectedId(p.id)}
                className={`card space-y-2 p-4 text-left transition hover:border-white/20 ${p.id === selectedId ? 'ring-2 ring-emerald-500/60' : ''}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-semibold">{p.name}</h2>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs ${STATUS_STYLE[p.status]}`}>{STATUSES[p.status]}</span>
                </div>
                <p className="text-sm text-zinc-400">
                  {p.next_step ? `Next: ${p.next_step}` : <span className="italic text-zinc-600">No next step yet</span>}
                </p>
                <p className="text-xs text-zinc-500">{openCount(p.id)} open tasks</p>
              </button>
            ))}
            {projects.length === 0 && (
              <div className="card flex flex-col items-start justify-center gap-3 p-4">
                <p className="text-sm text-zinc-400">No projects yet.</p>
                <button className="btn" onClick={() => addProjects(STARTERS)}>
                  Add my 5 projects
                </button>
              </div>
            )}
            <NewProject onAdd={(name) => addProjects([{ name }])} />
          </section>

          <section className="grid items-start gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              {selected ? (
                <ProjectDetail
                  key={selected.id}
                  project={selected}
                  onUpdate={(patch) => updateProject(selected.id, patch)}
                  onDelete={() => deleteProject(selected)}
                >
                  <TaskList
                    tasks={tasks.filter((t) => t.project_id === selected.id)}
                    onAdd={(title) => addTask(selected.id, title)}
                    placeholder="Add a task…"
                    {...taskActions}
                  />
                </ProjectDetail>
              ) : (
                <p className="card p-6 text-sm text-zinc-500">Pick a project above to see its notes and tasks.</p>
              )}
            </div>
            <div className="card space-y-3 p-4">
              <h2 className="lbl">Inbox</h2>
              <TaskList
                tasks={tasks.filter((t) => !t.project_id)}
                onAdd={(title) => addTask(null, title)}
                placeholder="Quick idea…"
                projects={projects}
                {...taskActions}
              />
            </div>
          </section>
        </>
      )}
    </div>
  )
}

function NewProject({ onAdd }) {
  const [name, setName] = useState('')
  return (
    <form
      className="card flex items-center gap-2 border-dashed p-4"
      onSubmit={(e) => {
        e.preventDefault()
        if (name.trim()) onAdd(name.trim())
        setName('')
      }}
    >
      <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="New project…" maxLength={80} />
      <button className="btn" aria-label="Add project">
        <Plus className="h-4 w-4" />
      </button>
    </form>
  )
}

/** Text that saves itself 0.8s after you stop typing, or when you click away. */
function AutoField({ value, onSave, multiline, ...props }) {
  const [v, setV] = useState(value)
  useEffect(() => {
    if (v === value) return
    const t = setTimeout(() => onSave(v), 800)
    return () => clearTimeout(t)
  }, [v])
  const Tag = multiline ? 'textarea' : 'input'
  return <Tag className="input" value={v} onChange={(e) => setV(e.target.value)} onBlur={() => v !== value && onSave(v)} {...props} />
}

function ProjectDetail({ project, onUpdate, onDelete, children }) {
  return (
    <div className="card space-y-4 p-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="min-w-0 flex-1">
          <AutoField value={project.name} onSave={(v) => v.trim() && onUpdate({ name: v.trim() })} maxLength={80} aria-label="Project name" />
        </div>
        <select className="input w-auto" value={project.status} onChange={(e) => onUpdate({ status: e.target.value })} aria-label="Status">
          {Object.entries(STATUSES).map(([k, label]) => (
            <option key={k} value={k}>
              {label}
            </option>
          ))}
        </select>
        <button className="btn-ghost" onClick={onDelete} aria-label="Delete project">
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
      <label className="block space-y-1.5">
        <span className="lbl">Next step</span>
        <AutoField value={project.next_step} onSave={(v) => onUpdate({ next_step: v })} maxLength={300} placeholder="The one thing to do next" />
      </label>
      <div className="space-y-1.5">
        <span className="lbl">Tasks</span>
        {children}
      </div>
      <label className="block space-y-1.5">
        <span className="lbl">Notes</span>
        <AutoField
          multiline
          rows={10}
          value={project.notes}
          onSave={(v) => onUpdate({ notes: v })}
          maxLength={50000}
          placeholder="Ideas, links, decisions…"
        />
      </label>
    </div>
  )
}

function TaskList({ tasks, onAdd, onUpdate, onDelete, placeholder, projects }) {
  const [title, setTitle] = useState('')
  const sorted = [...tasks.filter((t) => !t.done), ...tasks.filter((t) => t.done)]
  return (
    <div className="space-y-2">
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          if (title.trim()) onAdd(title.trim())
          setTitle('')
        }}
      >
        <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={placeholder} maxLength={300} />
        <button className="btn" aria-label="Add">
          <Plus className="h-4 w-4" />
        </button>
      </form>
      <ul className="space-y-0.5">
        {sorted.map((t) => (
          <li key={t.id} className="group flex items-center gap-2 rounded-md px-1 py-1 hover:bg-white/5">
            <label className="flex min-w-0 flex-1 items-center gap-2">
              <input type="checkbox" className="h-4 w-4 shrink-0 accent-emerald-500" checked={t.done} onChange={() => onUpdate(t.id, { done: !t.done })} />
              <span className={`break-words text-sm ${t.done ? 'text-zinc-500 line-through' : ''}`}>{t.title}</span>
            </label>
            {projects?.length > 0 && (
              <select
                className="rounded bg-transparent text-xs text-zinc-500 hover:text-zinc-200"
                value=""
                onChange={(e) => onUpdate(t.id, { project_id: e.target.value })}
                aria-label="Move to project"
              >
                <option value="">Move…</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            )}
            <button className="btn-ghost sm:opacity-0 sm:group-hover:opacity-100 sm:focus:opacity-100" onClick={() => onDelete(t.id)} aria-label="Delete">
              <Trash2 className="h-4 w-4" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
