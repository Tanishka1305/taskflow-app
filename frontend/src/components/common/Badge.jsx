import React from 'react'
import { getStatusLabel, getPriorityLabel } from '../../utils/helpers'

const Badge = ({ type, value }) => {
  const getClass = () => {
    if (type === 'status') return `badge badge-${value}`
    if (type === 'priority') return `badge badge-${value}`
    return 'badge'
  }

  const getLabel = () => {
    if (type === 'status') return getStatusLabel(value)
    if (type === 'priority') return getPriorityLabel(value)
    return value
  }

  return <span className={getClass()}>{getLabel()}</span>
}

export default Badge