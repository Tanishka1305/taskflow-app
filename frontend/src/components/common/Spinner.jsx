import React from 'react'
const Spinner = ({ size = 'md' }) => {
  const sizes = {
    sm: '16px',
    md: '32px',
    lg: '48px',
  }

  return (
    <div
      style={{
        width: sizes[size],
        height: sizes[size],
        border: '3px solid rgba(99, 102, 241, 0.2)',
        borderTop: '3px solid #6366f1',
        borderRadius: '50%',
        animation: 'spin 0.8s linear infinite',
      }}
    />
  )
}

export default Spinner