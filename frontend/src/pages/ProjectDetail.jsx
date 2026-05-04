import React from 'react'
import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import TaskCard from '../components/tasks/TaskCard'
import TaskModal from '../components/tasks/TaskModal'
import Spinner from '../components/common/Spinner'
import { getInitials } from '../utils/helpers'
import toast from 'react-hot-toast'

const ProjectDetail = () => {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [project, setProject] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showTaskModal, setShowTaskModal] = useState(false)
  const [memberEmail, setMemberEmail] = useState('')
  const [addingMember, setAddingMember] = useState(false)
  const [showAddMember, setShowAddMember] = useState(false)

  useEffect(() => {
    fetchProject()
  }, [id])

  const fetchProject = async () => {
    try {
      const res = await api.get(`/projects/${id}`)
      setProject(res.data.project)
    } catch (err) {
      toast.error('Failed to load project')
      navigate('/projects')
    } finally {
      setLoading(false)
    }
  }

  const handleAddMember = async (e) => {
    e.preventDefault()
    if (!memberEmail.trim()) return toast.error('Email is required')
    setAddingMember(true)
    try {
      await api.post(`/projects/${id}/members`, { email: memberEmail })
      toast.success('Member added!')
      setMemberEmail('')
      setShowAddMember(false)
      fetchProject()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add member')
    } finally {
      setAddingMember(false)
    }
  }

  const handleRemoveMember = async (userId) => {
    if (!window.confirm('Remove this member?')) return
    try {
      await api.delete(`/projects/${id}/members/${userId}`)
      toast.success('Member removed')
      fetchProject()
    } catch (err) {
      toast.error('Failed to remove member')
    }
  }

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Delete this task?')) return
    try {
      await api.delete(`/tasks/${taskId}`)
      toast.success('Task deleted')
      fetchProject()
    } catch (err) {
      toast.error('Failed to delete task')
    }
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <Spinner size="lg" />
      </div>
    )
  }

  const todoTasks = project?.tasks?.filter((t) => t.status === 'todo') || []
  const inProgressTasks = project?.tasks?.filter((t) => t.status === 'in_progress') || []
  const doneTasks = project?.tasks?.filter((t) => t.status === 'done') || []

  return (
    <div className="fade-in">
      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <button
          onClick={() => navigate('/projects')}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--text-secondary)',
            cursor: 'pointer',
            fontSize: '14px',
            fontFamily: 'Outfit, sans-serif',
            marginBottom: '12px',
            padding: 0,
          }}
        >
          ← Back to Projects
        </button>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1 style={{ fontSize: '28px', fontWeight: '700', marginBottom: '6px' }}>
              {project?.name}
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
              {project?.description || 'No description'}
            </p>
          </div>
          {user?.role === 'admin' && (
            <button className="btn-primary" onClick={() => setShowTaskModal(true)}>
              + Add Task
            </button>
          )}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '24px' }}>
        {/* Tasks Section */}
        <div>
          {/* Progress bar */}
          <div className="glass" style={{ padding: '20px', marginBottom: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
              <span style={{ fontSize: '14px', fontWeight: '500' }}>Progress</span>
              <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
                {doneTasks.length}/{project?.tasks?.length || 0} tasks done
              </span>
            </div>
            <div style={{
              height: '8px',
              background: 'rgba(255,255,255,0.05)',
              borderRadius: '4px',
              overflow: 'hidden',
            }}>
              <div style={{
                height: '100%',
                width: `${project?.tasks?.length ? (doneTasks.length / project.tasks.length) * 100 : 0}%`,
                background: 'linear-gradient(90deg, #6366f1, #10b981)',
                borderRadius: '4px',
                transition: 'width 0.5s ease',
              }} />
            </div>

            {/* Task counts */}
            <div style={{ display: 'flex', gap: '16px', marginTop: '12px' }}>
              {[
                { label: 'To Do', count: todoTasks.length, color: '#94a3b8' },
                { label: 'In Progress', count: inProgressTasks.length, color: '#f59e0b' },
                { label: 'Done', count: doneTasks.length, color: '#10b981' },
              ].map((s) => (
                <div key={s.label} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: s.color }} />
                  <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                    {s.label}: {s.count}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Task List */}
          {project?.tasks?.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-secondary)' }}>
              <p style={{ fontSize: '40px', marginBottom: '12px' }}>✅</p>
              <p style={{ fontSize: '16px', fontWeight: '500', color: 'var(--text-primary)', marginBottom: '6px' }}>
                No tasks yet
              </p>
              <p style={{ fontSize: '13px' }}>Add tasks to get started</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {project?.tasks?.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onUpdate={fetchProject}
                  onDelete={handleDeleteTask}
                />
              ))}
            </div>
          )}
        </div>

        {/* Members Section */}
        <div>
          <div className="glass" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h2 style={{ fontSize: '16px', fontWeight: '600' }}>👥 Members</h2>
              {user?.role === 'admin' && (
                <button
                  onClick={() => setShowAddMember(!showAddMember)}
                  style={{
                    background: 'rgba(99,102,241,0.1)',
                    border: '1px solid rgba(99,102,241,0.2)',
                    color: '#6366f1',
                    padding: '4px 10px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontSize: '12px',
                    fontFamily: 'Outfit, sans-serif',
                  }}
                >
                  + Add
                </button>
              )}
            </div>

            {/* Add member form */}
            {showAddMember && (
              <form onSubmit={handleAddMember} style={{ marginBottom: '16px' }}>
                <input
                  className="input"
                  type="email"
                  placeholder="Member email"
                  value={memberEmail}
                  onChange={(e) => setMemberEmail(e.target.value)}
                  style={{ marginBottom: '8px' }}
                />
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={addingMember}
                  style={{ width: '100%', padding: '8px', fontSize: '13px' }}
                >
                  {addingMember ? 'Adding...' : 'Add Member'}
                </button>
              </form>
            )}

            {/* Member list */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {project?.members?.map((member) => (
                <div
                  key={member.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px',
                    background: 'rgba(255,255,255,0.02)',
                    borderRadius: '10px',
                    border: '1px solid var(--border)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '8px',
                      background: 'linear-gradient(135deg, #6366f1, #a855f7)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '12px',
                      fontWeight: '600',
                      color: 'white',
                      flexShrink: 0,
                    }}>
                      {getInitials(member.user?.name)}
                    </div>
                    <div>
                      <p style={{ fontSize: '13px', fontWeight: '500' }}>{member.user?.name}</p>
                      <p style={{ fontSize: '11px', color: 'var(--text-secondary)', textTransform: 'capitalize' }}>
                        {member.role}
                      </p>
                    </div>
                  </div>

                  {user?.role === 'admin' && member.user?.id !== user?.id && (
                    <button
                      onClick={() => handleRemoveMember(member.user?.id)}
                      style={{
                        background: 'rgba(239,68,68,0.1)',
                        border: 'none',
                        color: '#ef4444',
                        width: '24px',
                        height: '24px',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontSize: '14px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Task Modal */}
      {showTaskModal && (
        <TaskModal
          onClose={() => setShowTaskModal(false)}
          onSuccess={fetchProject}
          projectId={id}
        />
      )}
    </div>
  )
}

export default ProjectDetail    