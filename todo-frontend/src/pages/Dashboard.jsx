import React, { useEffect, useState } from "react";
import StatCard from "../components/StatCard";
import { useTaskStore } from "../stores/taskStore";
import { useAuthStore } from "../stores/authStore";
import TaskModal from "../components/TaskModal";

export default function Dashboard() {
  const { user } = useAuthStore();
  const { stats, fetchStats, fetchTasks, tasks } = useTaskStore();
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    fetchStats();
    // Fetch upcoming tasks (just general fetch, then we filter)
    useTaskStore.getState().setFilters({ sortBy: 'dueDate', order: 'ASC', status: 'pending' });
  }, [fetchStats]);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Bom dia' : hour < 18 ? 'Boa tarde' : 'Boa noite';

  const dueSoonTasks = tasks.filter(t => t.dueDate && new Date(t.dueDate) > new Date() && t.status !== 'completed').slice(0, 5);

  return (
    <div className="dashboard">
      <h2 className="page-title">{greeting}, {user?.name?.split(' ')[0]}!</h2>
      <p className="page-subtitle">Aqui está o resumo das suas atividades.</p>
      
      <div className="stat-grid">
        <StatCard title="Total de Tarefas" value={stats.total} icon="📋" colorVariant="blue" />
        <StatCard title="Concluídas Hoje" value={stats.completedToday} icon="✅" colorVariant="green" />
        <StatCard title="Atrasadas" value={stats.overdue} icon="⏰" colorVariant="red" />
        <StatCard title="Em Andamento" value={stats.inProgress} icon="🔄" colorVariant="orange" />
      </div>

      <div style={{ marginTop: '24px' }}>
        <h3 style={{ marginBottom: '16px', fontSize: '18px' }}>Próximas Tarefas</h3>
        {dueSoonTasks.length === 0 ? (
          <div className="empty-state" style={{ padding: '24px', background: 'var(--glass-bg)', borderRadius: 'var(--radius-lg)' }}>
            <div className="empty-state-text">Nenhuma tarefa próxima.</div>
          </div>
        ) : (
          <div className="task-list">
            {dueSoonTasks.map(task => (
              <div key={task.id} style={{ padding: '16px', background: 'var(--glass-bg)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--glass-border)' }}>
                <div style={{ fontWeight: 'bold' }}>{task.title}</div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Vence em: {new Date(task.dueDate).toLocaleDateString()}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      <button className="fab" onClick={() => setIsModalOpen(true)}>+</button>
      
      {isModalOpen && <TaskModal onClose={() => setIsModalOpen(false)} />}
    </div>
  );
}
