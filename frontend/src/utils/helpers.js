import { format, isAfter, isBefore, parseISO } from 'date-fns'

export const formatDate = (date) => {
  if (!date) return 'No due date'
  return format(parseISO(date), 'MMM dd, yyyy')
}

export const isOverdue = (date) => {
  if (!date) return false
  return isBefore(parseISO(date), new Date())
}

export const isUpcoming = (date, days = 3) => {
  if (!date) return false
  const future = new Date()
  future.setDate(future.getDate() + days)
  return isAfter(parseISO(date), new Date()) && isBefore(parseISO(date), future)
}

export const getStatusLabel = (status) => {
  const labels = {
    todo: 'To Do',
    in_progress: 'In Progress',
    done: 'Done',
  }
  return labels[status] || status
}

export const getPriorityLabel = (priority) => {
  const labels = {
    low: 'Low',
    medium: 'Medium',
    high: 'High',
  }
  return labels[priority] || priority
}

export const getInitials = (name) => {
  if (!name) return '?'
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

export const truncate = (str, length = 60) => {
  if (!str) return ''
  return str.length > length ? str.slice(0, length) + '...' : str
}