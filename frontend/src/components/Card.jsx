import React from 'react';

export default function Card({ children, className = '' }) {
  return (
    <div className={`glass-panel card ${className}`}>
      {children}
    </div>
  );
}
