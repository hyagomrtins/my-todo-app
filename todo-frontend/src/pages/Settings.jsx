import React, { useState } from "react";
import { useAuthStore } from "../stores/authStore";
import { toast } from "../stores/toastStore";

export default function Settings() {
  const { user, updateProfile, logout } = useAuthStore();
  const [name, setName] = useState(user?.name || '');
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    
    setIsSaving(true);
    try {
      await updateProfile(name);
      toast.success("Perfil atualizado!");
    } catch (err) {
      toast.error("Erro ao atualizar perfil.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="settings-page">
      <h2 className="page-title">Configurações</h2>
      
      <div style={{ maxWidth: '500px', background: 'var(--glass-bg)', padding: '24px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--glass-border)' }}>
        <h3 style={{ marginBottom: '16px' }}>Meu Perfil</h3>
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="form-group">
            <label className="form-label">E-mail (não pode ser alterado)</label>
            <input 
              type="email" 
              className="form-input" 
              value={user?.email || ''} 
              disabled 
              style={{ opacity: 0.5 }}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Nome</label>
            <input 
              type="text" 
              className="form-input" 
              value={name}
              onChange={e => setName(e.target.value)}
              required
            />
          </div>

          <div style={{ marginTop: '8px' }}>
            <button type="submit" className="btn btn-primary" disabled={isSaving}>
              {isSaving ? 'Salvando...' : 'Salvar Alterações'}
            </button>
          </div>
        </form>

        <div style={{ marginTop: '32px', paddingTop: '24px', borderTop: '1px solid var(--border-subtle)' }}>
          <h3 style={{ marginBottom: '16px', color: 'var(--danger-light)' }}>Zona de Perigo</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '16px' }}>
            Encerrar sua sessão atual.
          </p>
          <button className="btn btn-danger" onClick={logout}>
            Sair da Conta
          </button>
        </div>
      </div>
    </div>
  );
}
