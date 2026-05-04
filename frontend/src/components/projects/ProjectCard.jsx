import React from 'react'
import { useNavigate } from 'react-router-dom'
import { getInitials, truncate } from '../../utils/helpers'
import { useAuth } from '../../context/AuthContext'

const ProjectCard = ({ project, onDelete }) => {
  const navigate = useNavigate()
  const { user } = useAuth()

  return (
    <div
      className="glass fade-in"
      style={{
        padding: '24px',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        position: 'relative',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = 'rgba(99,102,241,0.4)'
        e.currentTarget.style.transform = 'translateY(-3px)'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'
        e.currentTarget.style.transform = 'translateY(0)'
      }}
      onClick={() => navigate(`/projects/${project.id}`)}
    >
      {/* Top row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
        <div
          style={{
            width: '42px',
            height: '42px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, #6366f1, #a855f7)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '18px',
          }}
        >
          📁
        </div>

        {user?.role === 'admin' && (
          <button
            onClick={(e) => {
              e.stopPropagation()
              onDelete(project.id)
            }}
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

      {/* Project name */}
      <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '6px', color: 'var(--text-primary)' }}>
        {project.name}
      </h3>

      {/* Description */}
      <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '16px', lineHeight: '1.5' }}>
        {truncate(project.description || 'No description provided', 80)}
      </p>

      {/* Footer */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        {/* Members */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          {project.members?.slice(0, 4).map((member, i) => (
            <div
              key={member.id}
              title={member.user?.name}
              style={{
                width: '28px',
                height: '28px',
                borderRadius: '8px',
                background: `hsl(${i * 60 + 200}, 70%, 50%)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '11px',
                fontWeight: '600',
                color: 'white',
                marginLeft: i > 0 ? '-6px' : '0',
                border: '2px solid var(--bg-secondary)',
              }}
            >
              {getInitials(member.user?.name)}
            </div>
          ))}
          {project.members?.length > 4 && (
            <span style={{ fontSize: '12px', color: 'var(--text-secondary)', marginLeft: '4px' }}>
              +{project.members.length - 4}
            </span>
          )}
        </div>

        {/* Task count */}
        <div style={{
          background: 'rgba(99,102,241,0.1)',
          border: '1px solid rgba(99,102,241,0.2)',
          borderRadius: '8px',
          padding: '3px 10px',
          fontSize: '12px',
          color: '#6366f1',
        }}>
          {project.tasks?.length || 0} tasks
        </div>
      </div>
    </div>
  )
}

export default ProjectCard