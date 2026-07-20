import React, { useState, useEffect, useMemo } from 'react'

const STATUS = {
  applied: { label: 'BOARDING', order: 0 },
  interview: { label: 'PROCESSING', order: 1 },
  offer: { label: 'DEPARTED', order: 2 },
  rejected: { label: 'CANCELLED', order: 3 },
}

const STORAGE_KEY = 'job-tracker-applications'

const SEED = [
  {
    id: crypto.randomUUID(),
    company: 'Northwind Labs',
    role: 'Frontend Engineer',
    status: 'interview',
    dateApplied: '2026-06-18',
    location: 'Remote',
    link: '',
    notes: 'Second round scheduled — take-home due Friday.',
  },
  {
    id: crypto.randomUUID(),
    company: 'Alto Systems',
    role: 'Product Designer',
    status: 'applied',
    dateApplied: '2026-07-02',
    location: 'Bengaluru',
    link: '',
    notes: '',
  },
  {
    id: crypto.randomUUID(),
    company: 'Kestrel Analytics',
    role: 'Data Engineer',
    status: 'rejected',
    dateApplied: '2026-05-30',
    location: 'Hyderabad',
    link: '',
    notes: 'Went with an internal candidate.',
  },
]

function loadInitial() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch (e) {
    console.error('Failed to load saved applications', e)
  }
  return SEED
}

function formatDate(iso) {
  if (!iso) return '—'
  const d = new Date(iso + 'T00:00:00')
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
}

function daysSince(iso) {
  if (!iso) return null
  const then = new Date(iso + 'T00:00:00').getTime()
  const now = new Date().setHours(0, 0, 0, 0)
  return Math.round((now - then) / 86400000)
}

const emptyDraft = {
  company: '',
  role: '',
  status: 'applied',
  dateApplied: new Date().toISOString().slice(0, 10),
  location: '',
  link: '',
  notes: '',
}

export default function App() {
  const [applications, setApplications] = useState(loadInitial)
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [draft, setDraft] = useState(emptyDraft)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(applications))
  }, [applications])

  const counts = useMemo(() => {
    const c = { all: applications.length, applied: 0, interview: 0, offer: 0, rejected: 0 }
    applications.forEach((a) => (c[a.status] = (c[a.status] || 0) + 1))
    return c
  }, [applications])

  const visible = useMemo(() => {
    let list = [...applications]
    if (filter !== 'all') list = list.filter((a) => a.status === filter)
    if (query.trim()) {
      const q = query.trim().toLowerCase()
      list = list.filter(
        (a) =>
          a.company.toLowerCase().includes(q) ||
          a.role.toLowerCase().includes(q) ||
          a.location.toLowerCase().includes(q)
      )
    }
    list.sort((a, b) => (a.dateApplied < b.dateApplied ? 1 : -1))
    return list
  }, [applications, filter, query])

  function openNewForm() {
    setDraft(emptyDraft)
    setEditingId(null)
    setFormOpen(true)
  }

  function openEditForm(app) {
    setDraft(app)
    setEditingId(app.id)
    setFormOpen(true)
  }

  function closeForm() {
    setFormOpen(false)
    setEditingId(null)
  }

  function saveDraft(e) {
    e.preventDefault()
    if (!draft.company.trim() || !draft.role.trim()) return
    if (editingId) {
      setApplications((prev) => prev.map((a) => (a.id === editingId ? { ...draft, id: editingId } : a)))
    } else {
      setApplications((prev) => [...prev, { ...draft, id: crypto.randomUUID() }])
    }
    closeForm()
  }

  function removeApplication(id) {
    setApplications((prev) => prev.filter((a) => a.id !== id))
  }

  function cycleStatus(app) {
    const order = ['applied', 'interview', 'offer', 'rejected']
    const next = order[(order.indexOf(app.status) + 1) % order.length]
    setApplications((prev) => prev.map((a) => (a.id === app.id ? { ...a, status: next } : a)))
  }

  return (
    <div className="board">
      <header className="board__header">
        <div className="board__title">
          <span className="board__eyebrow">TERMINAL 1 — CAREER</span>
          <h1>Departures</h1>
        </div>
        <button className="btn btn--primary" onClick={openNewForm}>
          + Log application
        </button>
      </header>

      <section className="summary" aria-label="Status summary">
        <SummaryTile label="ALL FLIGHTS" value={counts.all} active={filter === 'all'} onClick={() => setFilter('all')} />
        <SummaryTile
          label={STATUS.applied.label}
          sub="Applied"
          value={counts.applied}
          tone="applied"
          active={filter === 'applied'}
          onClick={() => setFilter('applied')}
        />
        <SummaryTile
          label={STATUS.interview.label}
          sub="Interviewing"
          value={counts.interview}
          tone="interview"
          active={filter === 'interview'}
          onClick={() => setFilter('interview')}
        />
        <SummaryTile
          label={STATUS.offer.label}
          sub="Offer"
          value={counts.offer}
          tone="offer"
          active={filter === 'offer'}
          onClick={() => setFilter('offer')}
        />
        <SummaryTile
          label={STATUS.rejected.label}
          sub="Rejected"
          value={counts.rejected}
          tone="rejected"
          active={filter === 'rejected'}
          onClick={() => setFilter('rejected')}
        />
      </section>

      <section className="toolbar">
        <input
          className="search"
          type="text"
          placeholder="Search company, role, or city…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <span className="toolbar__hint">Tap a status chip to flip it to the next stage</span>
      </section>

      <section className="manifest" role="table" aria-label="Applications">
        <div className="manifest__head" role="row">
          <span role="columnheader">Company</span>
          <span role="columnheader">Role</span>
          <span role="columnheader">Status</span>
          <span role="columnheader">Applied</span>
          <span role="columnheader">Location</span>
          <span role="columnheader" className="manifest__actions-head">
            Actions
          </span>
        </div>

        {visible.length === 0 && (
          <div className="manifest__empty">
            <p>No flights on this board.</p>
            <span>Log an application to see it appear here.</span>
          </div>
        )}

        {visible.map((app) => {
          const d = daysSince(app.dateApplied)
          return (
            <div className="manifest__row" role="row" key={app.id}>
              <span className="cell cell--company" role="cell">
                {app.company}
              </span>
              <span className="cell" role="cell">
                {app.role}
              </span>
              <span className="cell" role="cell">
                <button
                  className={`chip chip--${app.status}`}
                  onClick={() => cycleStatus(app)}
                  title="Click to advance status"
                >
                  {STATUS[app.status].label}
                </button>
              </span>
              <span className="cell cell--muted" role="cell">
                {formatDate(app.dateApplied)}
                {d !== null && <span className="cell__days"> · D+{d}</span>}
              </span>
              <span className="cell cell--muted" role="cell">
                {app.location || '—'}
              </span>
              <span className="cell cell--actions" role="cell">
                <button className="icon-btn" onClick={() => openEditForm(app)} aria-label={`Edit ${app.company}`}>
                  Edit
                </button>
                <button
                  className="icon-btn icon-btn--danger"
                  onClick={() => removeApplication(app.id)}
                  aria-label={`Delete ${app.company}`}
                >
                  Delete
                </button>
              </span>
            </div>
          )
        })}
      </section>

      {formOpen && (
        <div className="modal" role="dialog" aria-modal="true" aria-label="Application form">
          <div className="modal__panel">
            <h2>{editingId ? 'Edit application' : 'Log a new application'}</h2>
            <form onSubmit={saveDraft} className="form">
              <label>
                Company
                <input
                  required
                  value={draft.company}
                  onChange={(e) => setDraft({ ...draft, company: e.target.value })}
                  placeholder="Northwind Labs"
                />
              </label>
              <label>
                Role
                <input
                  required
                  value={draft.role}
                  onChange={(e) => setDraft({ ...draft, role: e.target.value })}
                  placeholder="Frontend Engineer"
                />
              </label>
              <div className="form__row">
                <label>
                  Status
                  <select value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value })}>
                    <option value="applied">Applied</option>
                    <option value="interview">Interviewing</option>
                    <option value="offer">Offer</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </label>
                <label>
                  Date applied
                  <input
                    type="date"
                    value={draft.dateApplied}
                    onChange={(e) => setDraft({ ...draft, dateApplied: e.target.value })}
                  />
                </label>
              </div>
              <div className="form__row">
                <label>
                  Location
                  <input
                    value={draft.location}
                    onChange={(e) => setDraft({ ...draft, location: e.target.value })}
                    placeholder="Remote / City"
                  />
                </label>
                <label>
                  Job link
                  <input
                    value={draft.link}
                    onChange={(e) => setDraft({ ...draft, link: e.target.value })}
                    placeholder="https://…"
                  />
                </label>
              </div>
              <label>
                Notes
                <textarea
                  rows={3}
                  value={draft.notes}
                  onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
                  placeholder="Interview panel, contacts, follow-ups…"
                />
              </label>
              <div className="form__actions">
                <button type="button" className="btn" onClick={closeForm}>
                  Cancel
                </button>
                <button type="submit" className="btn btn--primary">
                  {editingId ? 'Save changes' : 'Add to board'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

function SummaryTile({ label, sub, value, tone, active, onClick }) {
  return (
    <button className={`tile tile--${tone || 'all'} ${active ? 'tile--active' : ''}`} onClick={onClick}>
      <span className="tile__value">{String(value).padStart(2, '0')}</span>
      <span className="tile__label">{label}</span>
      {sub && <span className="tile__sub">{sub}</span>}
    </button>
  )
}
