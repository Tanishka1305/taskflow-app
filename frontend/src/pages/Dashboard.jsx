import React from 'react'
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import Badge from '../components/common/Badge'
import Spinner from '../components/common/Spinner'
import { formatDate, isOverdue } from '../utils/helpers'
import toast from 'react-hot-toast'

const StatCard = ({ label, value, icon, color }) => (
  <div className="stat-card" style={{ borderTop: `3px solid ${color}` }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <div>
        <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '8px' }}>{label}</p>
        <p style={{ fontSize: '32px', fontWeight: '700', color: 'var(--text-primary)' }}>{value}</p>
      </div>
      <div style={{
        width: '44px',
        height: '44px',
        borderRadius: '12px',
        background: `${color}20`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '20px',
      }}>
        {icon}
      </div>
    </div>
  </div>
)

const Dashboard = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboard()
  }, [])

  const fetchDashboard = async () => {
    try {
      const res = await api.get('/dashboard')
      setData(res.data)
    } catch (err) {
      toast.error('Failed to load dashboard')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <Spinner size="lg" />
      </div>
    )
  }

  return (
   <div className="fade-in" style={{ maxWidth: '100%', width: '100%' }}>
      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: '700', marginBottom: '6px' }}>
          Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 18 ? 'Afternoon' : 'Evening'},{' '}
          <span className="gradient-text">{user?.name?.split(' ')[0]}</span> 👋
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
          Here's what's happening with your projects today.
        </p>
      </div>

      {/* Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '32px' }}>
        <StatCard label="Total Tasks" value={data?.stats?.totalTasks || 0} icon="📋" color="#6366f1" />
        <StatCard label="To Do" value={data?.stats?.todoTasks || 0} icon="⭕" color="#94a3b8" />
        <StatCard label="In Progress" value={data?.stats?.inProgressTasks || 0} icon="🔄" color="#f59e0b" />
        <StatCard label="Done" value={data?.stats?.doneTasks || 0} icon="✅" color="#10b981" />
        <StatCard label="Projects" value={data?.stats?.totalProjects || 0} icon="📁" color="#a855f7" />
        {user?.role === 'admin' && (
          <StatCard label="Total Members" value={data?.stats?.totalMembers || 0} icon="👥" color="#ec4899" />
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        {/* Overdue Tasks */}
        <div className="glass" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2 style={{ fontSize: '16px', fontWeight: '600' }}>⚠️ Overdue Tasks</h2>
            <span style={{
              background: 'rgba(239,68,68,0.1)',
              color: '#ef4444',
              padding: '3px 10px',
              borderRadius: '20px',
              fontSize: '12px',
            }}>
              {data?.overdueTasks?.length || 0} tasks
            </span>
          </div>

          {data?.overdueTasks?.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '24px', color: 'var(--text-secondary)' }}>
              <p style={{ fontSize: '32px', marginBottom: '8px' }}>🎉</p>
              <p style={{ fontSize: '14px' }}>No overdue tasks!</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {data?.overdueTasks?.map((task) => (
                <div
                  key={task.id}
                  onClick={() => navigate('/tasks')}
                  style={{
                    padding: '12px',
                    background: 'rgba(239,68,68,0.05)',
                    border: '1px solid rgba(239,68,68,0.15)',
                    borderRadius: '10px',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(239,68,68,0.1)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(239,68,68,0.05)'}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <p style={{ fontSize: '14px', fontWeight: '500' }}>{task.title}</p>
                    <Badge type="priority" value={task.priority} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '6px' }}>
                    <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                      {task.project?.name}
                    </span>
                    <span style={{ fontSize: '12px', color: '#ef4444' }}>
                      Due: {formatDate(task.due_date)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Tasks */}
        <div className="glass" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2 style={{ fontSize: '16px', fontWeight: '600' }}>🕒 Recent Tasks</h2>
            <button
              onClick={() => navigate('/tasks')}
              style={{
                background: 'none',
                border: 'none',
                color: '#6366f1',
                fontSize: '13px',
                cursor: 'pointer',
                fontFamily: 'Outfit, sans-serif',
              }}
            >
              View all →
            </button>
          </div>

          {data?.recentTasks?.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '24px', color: 'var(--text-secondary)' }}>
              <p style={{ fontSize: '32px', marginBottom: '8px' }}>📝</p>
              <p style={{ fontSize: '14px' }}>No tasks yet</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {data?.recentTasks?.map((task) => (
                <div
                  key={task.id}
                  style={{
                    padding: '12px',
                    background: 'rgba(255,255,255,0.02)',
                    border: '1px solid var(--border)',
                    borderRadius: '10px',
                    transition: 'all 0.2s ease',
                    cursor: 'pointer',
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.borderColor = 'rgba(99,102,241,0.3)'}
                  onMouseLeave={(e) => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'}
                  onClick={() => navigate('/tasks')}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <p style={{ fontSize: '14px', fontWeight: '500' }}>{task.title}</p>
                    <Badge type="status" value={task.status} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '6px' }}>
                    <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                      {task.project?.name}
                    </span>
                    <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                      {formatDate(task.due_date)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Dashboard