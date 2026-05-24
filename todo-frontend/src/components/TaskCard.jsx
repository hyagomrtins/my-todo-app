import React from 'react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function TaskCard({ task, onToggleComplete, onEdit, onDelete }) {
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'completed';

  return (
    <div className="task-card">
      <div className="task-card-header">
        <label className="status-toggle">
          <input 
            type="checkbox" 
            checked={task.status === 'completed'} 
            onChange={() => onToggleComplete(task.id)}
          />
          <div className="status-toggle-track">
            <div className="status-toggle-thumb"></div>
          </div>
        </label>
        
        <div className={`task-card-title ${task.status === 'completed' ? 'completed' : ''}`}>
          {task.title}
        </div>
      </div>

      {task.description && (
        <div className="task-card-description">
          {task.description}
        </div>
      )}

      <div className="task-card-footer">
        <div className="task-card-meta">
          <span className={`priority-badge priority-${task.priority}`}>
            {task.priority === 'low' ? 'Baixa' : task.priority === 'medium' ? 'Média' : 'Alta'}
          </span>
          
          {task.dueDate && (
            <span className={`task-card-date ${isOverdue ? 'overdue' : ''}`}>
              📅 {format(new Date(task.dueDate), 'dd MMM, yyyy', { locale: ptBR })}
            </span>
          )}
        </div>

        <div className="task-card-actions">
          <button className="task-action-btn" onClick={() => onEdit(task)}>✏️ Editar</button>
          <button className="task-action-btn delete" onClick={() => onDelete(task)}>🗑️ Excluir</button>
        </div>
      </div>

      {task.tags && task.tags.length > 0 && (
        <div className="task-card-tags">
          {task.tags.map(tag => (
            <span key={tag.id} className="tag-chip">
              <span className="tag-chip-dot" style={{ backgroundColor: tag.color }}></span>
              {tag.name}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
