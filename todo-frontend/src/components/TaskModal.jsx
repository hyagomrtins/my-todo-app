import React, { useState, useEffect } from 'react';
import { useCategoryStore } from '../stores/categoryStore';
import { useTagStore } from '../stores/tagStore';
import { useTaskStore } from '../stores/taskStore';
import { toast } from '../stores/toastStore';

export default function TaskModal({ task, onClose }) {
  const { categories, fetchCategories } = useCategoryStore();
  const { tags, fetchTags } = useTagStore();
  const { createTask, updateTask } = useTaskStore();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'medium',
    dueDate: '',
    categoryId: '',
    tagIds: []
  });

  useEffect(() => {
    fetchCategories();
    fetchTags();
    if (task) {
      setFormData({
        title: task.title || '',
        description: task.description || '',
        priority: task.priority || 'medium',
        dueDate: task.dueDate ? task.dueDate.split('T')[0] : '',
        categoryId: task.categoryId || '',
        tagIds: task.tags ? task.tags.map(t => t.id) : []
      });
    }
  }, [task, fetchCategories, fetchTags]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleTagToggle = (tagId) => {
    setFormData(prev => {
      const isSelected = prev.tagIds.includes(tagId);
      return {
        ...prev,
        tagIds: isSelected ? prev.tagIds.filter(id => id !== tagId) : [...prev.tagIds, tagId]
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      toast.error("O título é obrigatório.");
      return;
    }

    try {
      const dataToSubmit = {
        ...formData,
        dueDate: formData.dueDate ? new Date(formData.dueDate).toISOString() : null,
        categoryId: formData.categoryId || null,
      };

      if (task) {
        await updateTask(task.id, dataToSubmit);
        toast.success("Tarefa atualizada!");
      } else {
        await createTask(dataToSubmit);
        toast.success("Tarefa criada!");
      }
      onClose();
    } catch (err) {
      toast.error(err.toString());
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">{task ? 'Editar Tarefa' : 'Nova Tarefa'}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <form className="modal-body" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Título</label>
            <input 
              type="text" 
              name="title"
              className="form-input" 
              value={formData.title}
              onChange={handleChange}
              placeholder="O que você precisa fazer?"
              autoFocus
            />
          </div>

          <div className="form-group">
            <label className="form-label">Descrição</label>
            <textarea 
              name="description"
              className="form-textarea" 
              value={formData.description}
              onChange={handleChange}
              placeholder="Detalhes adicionais..."
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Prioridade</label>
              <select 
                name="priority"
                className="form-select" 
                value={formData.priority}
                onChange={handleChange}
              >
                <option value="low">Baixa</option>
                <option value="medium">Média</option>
                <option value="high">Alta</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Data de Vencimento</label>
              <input 
                type="date" 
                name="dueDate"
                className="form-input" 
                value={formData.dueDate}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Categoria</label>
            <select 
              name="categoryId"
              className="form-select" 
              value={formData.categoryId}
              onChange={handleChange}
            >
              <option value="">Sem categoria</option>
              {categories.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Tags</label>
            <div className="form-checkbox-group">
              {tags.map(tag => (
                <label 
                  key={tag.id} 
                  className={`form-checkbox-label ${formData.tagIds.includes(tag.id) ? 'checked' : ''}`}
                >
                  <span className="tag-chip-dot" style={{ backgroundColor: tag.color }}></span>
                  {tag.name}
                  <input 
                    type="checkbox" 
                    checked={formData.tagIds.includes(tag.id)}
                    onChange={() => handleTagToggle(tag.id)}
                  />
                </label>
              ))}
              {tags.length === 0 && <span style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>Nenhuma tag criada.</span>}
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancelar</button>
            <button type="submit" className="btn btn-primary">{task ? 'Salvar Alterações' : 'Criar Tarefa'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
