import React, { useEffect, useState } from "react";
import TaskCard from "../components/TaskCard";
import TaskModal from "../components/TaskModal";
import DeleteConfirmModal from "../components/DeleteConfirmModal";
import { useTaskStore } from "../stores/taskStore";
import { useCategoryStore } from "../stores/categoryStore";
import { toast } from "../stores/toastStore";

export default function Tasks() {
  const { tasks, isLoading, fetchTasks, setFilters, toggleComplete, deleteTask, filters } = useTaskStore();
  const { categories, fetchCategories } = useCategoryStore();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState(null);
  const [taskToDelete, setTaskToDelete] = useState(null);

  useEffect(() => {
    fetchTasks();
    fetchCategories();
  }, [fetchTasks, fetchCategories]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters({ [name]: value });
  };

  const handleSearch = (e) => {
    setFilters({ search: e.target.value });
  };

  const openEditModal = (task) => {
    setTaskToEdit(task);
    setIsModalOpen(true);
  };

  const openCreateModal = () => {
    setTaskToEdit(null);
    setIsModalOpen(true);
  };

  const confirmDelete = async () => {
    if (taskToDelete) {
      try {
        await deleteTask(taskToDelete.id);
        toast.success("Tarefa excluída.");
        setTaskToDelete(null);
      } catch (err) {
        toast.error("Erro ao excluir.");
      }
    }
  };

  return (
    <div className="tasks-page">
      <h2 className="page-title">Minhas Tarefas</h2>
      
      <div className="filter-bar">
        <div className="search-input-wrapper">
          <span className="search-input-icon">🔍</span>
          <input 
            type="text" 
            className="search-input" 
            placeholder="Buscar tarefas..." 
            value={filters.search}
            onChange={handleSearch}
          />
        </div>
        
        <select className="filter-select" name="status" value={filters.status} onChange={handleFilterChange}>
          <option value="">Todos os status</option>
          <option value="pending">Pendentes</option>
          <option value="in_progress">Em Andamento</option>
          <option value="completed">Concluídas</option>
        </select>
        
        <select className="filter-select" name="priority" value={filters.priority} onChange={handleFilterChange}>
          <option value="">Todas as prioridades</option>
          <option value="low">Baixa</option>
          <option value="medium">Média</option>
          <option value="high">Alta</option>
        </select>

        <select className="filter-select" name="categoryId" value={filters.categoryId} onChange={handleFilterChange}>
          <option value="">Todas as categorias</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      {isLoading ? (
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <div>Carregando tarefas...</div>
        </div>
      ) : tasks.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📋</div>
          <div className="empty-state-text">Nenhuma tarefa encontrada.</div>
          <div className="empty-state-sub">Crie uma nova ou ajuste seus filtros.</div>
        </div>
      ) : (
        <div className="task-list">
          {tasks.map(task => (
            <TaskCard 
              key={task.id} 
              task={task} 
              onToggleComplete={toggleComplete}
              onEdit={openEditModal}
              onDelete={setTaskToDelete}
            />
          ))}
        </div>
      )}

      <button className="fab" onClick={openCreateModal}>+</button>

      {isModalOpen && (
        <TaskModal 
          task={taskToEdit} 
          onClose={() => setIsModalOpen(false)} 
        />
      )}

      {taskToDelete && (
        <DeleteConfirmModal 
          onClose={() => setTaskToDelete(null)} 
          onConfirm={confirmDelete}
        />
      )}
    </div>
  );
}
