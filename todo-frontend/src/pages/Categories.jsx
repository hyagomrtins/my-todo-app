import React, { useEffect, useState } from "react";
import { useCategoryStore } from "../stores/categoryStore";
import { toast } from "../stores/toastStore";

export default function Categories() {
  const { categories, fetchCategories, createCategory, deleteCategory } = useCategoryStore();
  const [isAdding, setIsAdding] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatColor, setNewCatColor] = useState('#6B7280');

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    
    try {
      await createCategory({ name: newCatName, color: newCatColor });
      toast.success("Categoria criada!");
      setIsAdding(false);
      setNewCatName('');
    } catch (err) {
      toast.error(err.toString());
    }
  };

  const handleDelete = async (id) => {
    if (confirm("Excluir categoria? As tarefas associadas ficarão sem categoria.")) {
      try {
        await deleteCategory(id);
        toast.success("Categoria excluída.");
      } catch (err) {
        toast.error("Erro ao excluir.");
      }
    }
  };

  return (
    <div className="categories-page">
      <h2 className="page-title">Categorias</h2>
      <p className="page-subtitle">Organize suas tarefas em categorias personalizadas.</p>

      {isAdding && (
        <form className="inline-form" onSubmit={handleCreate} style={{ marginBottom: '24px' }}>
          <div className="inline-form-row">
            <input 
              type="text" 
              className="form-input" 
              placeholder="Nome da categoria" 
              value={newCatName}
              onChange={e => setNewCatName(e.target.value)}
              autoFocus
            />
            <input 
              type="color" 
              className="form-input" 
              style={{ width: '60px', padding: '4px' }}
              value={newCatColor}
              onChange={e => setNewCatColor(e.target.value)}
            />
          </div>
          <div className="inline-form-actions">
            <button type="button" className="btn btn-secondary" onClick={() => setIsAdding(false)}>Cancelar</button>
            <button type="submit" className="btn btn-primary">Salvar</button>
          </div>
        </form>
      )}

      <div className="manage-grid">
        {!isAdding && (
          <div className="add-card" onClick={() => setIsAdding(true)}>
            + Nova Categoria
          </div>
        )}
        
        {categories.map(cat => (
          <div key={cat.id} className="manage-card">
            <div className="manage-card-header">
              <div className="manage-card-name">
                <span className="color-dot" style={{ backgroundColor: cat.color }}></span>
                {cat.name}
              </div>
              <button 
                className="task-action-btn delete" 
                onClick={() => handleDelete(cat.id)}
                title="Excluir"
              >
                ✕
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
