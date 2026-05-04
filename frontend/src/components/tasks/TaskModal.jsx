import React from 'react'
import { useState, useEffect } from 'react'
import Modal from '../common/Modal'
import api from '../../api/axios'
import toast from 'react-hot-toast'

const TaskModal = ({ onClose, onSuccess, projectId }) => {
  const [form, setForm] = useState({
    title: '',
    description: '',
    project_id: projectId || '',
    assigned_to: '',
    priority: 'medium',
    due_date: '',
  })
  const [projects, setProjects] = useState([])
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchProjects()
  }, [])

  useEffect(() => {
    if (form.project_id) fetchMembers(form.project_id)
  }, [form.project_id])

  const fetchProjects = async () => {
    try {
      const res = await api.get('/projects')
      setProjects(res.data.projects)
    } catch (err) {
      toast.error('Failed to load projects')
    }
  }

  const fetchMembers = async (projectId) => {
    try {
      const res = await api.get(`/projects/${projectId}`)
      setMembers(res.data.project.members || [])
    } catch (err) {
      setMembers([])
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title.trim()) return toast.error('Title is required')
    if (!form.project_id) return toast.error('Please select a project')
    setLoading(true)
    try {
      await api.post('/tasks', {
        ...form,
        assigned_to: form.assigned_to || null,
      })
      toast.success('Task created!')
      onSuccess()
      onClose()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create task')
    } finally {
      setLoading(false)
    }
  }

  const selectStyle = {
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '10px',
    padding: '10px 14px',
    color: 'var(--text-primary)',
    fontFamily: 'Outfit, sans-serif',
    fontSize: '14px',
    width: '100%',
    outline: 'none',
    cursor: 'pointer',
  }

  const labelStyle = {
    fontSize: '13px',
    color: 'var(--text-secondary)',
    display: 'block',
    marginBottom: '6px',
  }

  return (
    <Modal title="Create New Task" onClose={onClose}>
      <form onSubmit={handleSubmit}>
        {/* Title */}
        <div style={{ marginBottom: '16px' }}>
          <label style={labelStyle}>Title *</label>
          <input
            className="input"
            placeholder="e.g. Design landing page"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
        </div>

        {/* Description */}
        <div style={{ marginBottom: '16px' }}>
          <label style={labelStyle}>Description</label>
          <textarea
            className="input"
            placeholder="Task details..."
            rows={2}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            style={{ resize: 'vertical' }}
          />
        </div>

        {/* Project */}
        <div style={{ marginBottom: '16px' }}>
          <label style={labelStyle}>Project *</label>
          <select
            style={selectStyle}
            value={form.project_id}
            onChange={(e) => setForm({ ...form, project_id: e.target.value, assigned_to: '' })}
          >
            <option value="">Select project</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id} style={{ background: '#1a1a2e' }}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        {/* Assign to */}
        <div style={{ marginBottom: '16px' }}>
          <label style={labelStyle}>Assign To</label>
          <select
            style={selectStyle}
            value={form.assigned_to}
            onChange={(e) => setForm({ ...form, assigned_to: e.target.value })}
            disabled={!form.project_id}
          >
            <option value="">Unassigned</option>
            {members.map((m) => (
              <option key={m.user?.id} value={m.user?.id} style={{ background: '#1a1a2e' }}>
                {m.user?.name} ({m.role})
              </option>
            ))}
          </select>
        </div>

        {/* Priority & Due date */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '24px' }}>
          <div>
            <label style={labelStyle}>Priority</label>
            <select
              style={selectStyle}
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
            >
              <option value="low" style={{ background: '#1a1a2e' }}>Low</option>
              <option value="medium" style={{ background: '#1a1a2e' }}>Medium</option>
              <option value="high" style={{ background: '#1a1a2e' }}>High</option>
            </select>
          </div>
          <div>
            <label style={labelStyle}>Due Date</label>
            <input
              className="input"
              type="date"
              value={form.due_date}
              onChange={(e) => setForm({ ...form, due_date: e.target.value })}
              style={{ colorScheme: 'dark' }}
            />
          </div>
        </div>

        {/* Buttons */}
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Creating...' : 'Create Task'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

export default TaskModal