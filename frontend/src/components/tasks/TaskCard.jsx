import React from 'react'
import { useAuth } from '../../context/AuthContext'
import Badge from '../common/Badge'
import { formatDate, isOverdue, getInitials } from '../../utils/helpers'
import api from '../../api/axios'
import toast from 'react-hot-toast'

const TaskCard = ({ task, onUpdate, onDelete }) => {
  const { user } = useAuth()

  const handleStatusChange = async (newStatus) => {
    try {
      await api.put(`/tasks/${task.id}`, { status: newStatus })
      toast.success('Status updated!')
      onUpdate()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status')
    }
  }

  const overdue = isOverdue(task.due_date) && task.status !== 'done'

  return (
    <div
      className="glass fade-in"
      style={{
        padding: '20px',
        transition: 'all 0.2s ease',
        borderLeft: overdue ? '3px solid #ef4444' : '3px solid transparent',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = overdue ? '#ef4444' : 'rgba(99,102,241,0.4)'
        e.currentTarget.style.transform = 'translateY(-2px)'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = overdue ? '#ef4444' : 'transparent'
        e.currentTarget.style.transform = 'translateY(0)'
      }}
    >
      {/* Top row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
        <h3 style={{ fontSize: '15px', fontWeight: '600', color: 'var(--text-primary)', flex: 1, marginRight: '12px' }}>
          {task.title}
        </h3>
        <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
          <Badge type="priority" value={task.priority} />
          <Badge type="status" value={task.status} />
        </div>
      </div>

      {/* Description */}
      {task.description && (
        <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '12px', lineHeight: '1.5' }}>
          {task.description}
        </p>
      )}

      {/* Meta row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
        {/* Project */}
        <span style={{
          fontSize: '12px',
          color: '#6366f1',
          background: 'rgba(99,102,241,0.1)',
          padding: '3px 8px',
          borderRadius: '6px',
        }}>
          {task.project?.name}
        </span>

        {/* Due date */}
        <span style={{
          fontSize: '12px',
          color: overdue ? '#ef4444' : 'var(--text-secondary)',
        }}>
          {overdue ? '⚠️ ' : '📅 '}
          {formatDate(task.due_date)}
        </span>
      </div>

      {/* Bottom row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        {/* Assignee */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {task.assignee ? (
            <>
              <div style={{
                width: '26px',
                height: '26px',
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #6366f1, #a855f7)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '11px',
                fontWeight: '600',
                color: 'white',
              }}>
                {getInitials(task.assignee.name)}
              </div>
              <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                {task.assignee.name}
              </span>
            </>
          ) : (
            <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Unassigned</span>
          )}
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: '6px' }}>
          {/* Status change dropdown */}
          <select
            value={task.status}
            onChange={(e) => handleStatusChange(e.target.value)}
            onClick={(e) => e.stopPropagation()}
            style={{
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.08)',
              color: 'var(--text-secondary)',
              padding: '4px 8px',
              borderRadius: '8px',
              fontSize: '12px',
              cursor: 'pointer',
              fontFamily: 'Outfit, sans-serif',
            }}
          >
            <option value="todo" style={{ background: '#1a1a2e' }}>To Do</option>
            <option value="in_progress" style={{ background: '#1a1a2e' }}>In Progress</option>
            <option value="done" style={{ background: '#1a1a2e' }}>Done</option>
          </select>

          {/* Delete button (admin only) */}
          {user?.role === 'admin' && (
            <button
              onClick={() => onDelete(task.id)}
              style={{
                background: 'rgba(239,68,68,0.1)',
                border: '1px solid rgba(239,68,68,0.2)',
                color: '#ef4444',
                padding: '4px 10px',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '12px',
              }}
            >
              Delete
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default TaskCard