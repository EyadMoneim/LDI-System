import React, { useState, useEffect } from 'react';
import { Building2, Plus, Edit2, Trash2, Check, X } from 'lucide-react';
import api from '../../api/axios';
import { useTranslation } from 'react-i18next';

const UniversityManagement = () => {
  const { t } = useTranslation();
  const [universities, setUniversities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newUniName, setNewUniName] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const fetchUniversities = async () => {
    try {
      // The axios interceptor strips response.data, so `res` IS the ApiResponse object:
      // { success: true, data: [...], message: "..." }
      const res = await api.get('/universities');
      if (res && res.data) {
        setUniversities(Array.isArray(res.data) ? res.data : []);
      } else if (Array.isArray(res)) {
        setUniversities(res);
      } else {
        setUniversities([]);
      }
    } catch (err) {
      console.error('Failed to load universities:', err);
      setError(t('uni_load_fail'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUniversities();
  }, []);

  const showSuccess = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newUniName.trim()) return;
    setError('');
    try {
      // Interceptor: on success, returns the ApiResponse object
      // On error (4xx/5xx), rejects with the ApiResponse error object
      await api.post('/universities', { name: newUniName.trim(), active: true });
      setNewUniName('');
      showSuccess(t('uni_add_success', { name: newUniName.trim() }));
      fetchUniversities();
    } catch (err) {
      // err is the rejected ApiResponse: { success: false, message: "..." }
      console.error('Failed to add university:', err);
      const msg = err?.message || (typeof err === 'string' ? err : t('uni_add_fail'));
      setError(msg);
    }
  };

  const handleUpdate = async (id, currentActive) => {
    if (!editName.trim()) return;
    setError('');
    try {
      await api.put(`/universities/${id}`, { name: editName.trim(), active: currentActive });
      setEditingId(null);
      showSuccess(t('uni_update_success'));
      fetchUniversities();
    } catch (err) {
      console.error('Failed to update university:', err);
      const msg = err?.message || t('uni_update_fail');
      setError(msg);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm(t('uni_delete_confirm'))) return;
    setError('');
    try {
      await api.delete(`/universities/${id}`);
      showSuccess(t('uni_delete_success'));
      fetchUniversities();
    } catch (err) {
      console.error('Failed to delete university:', err);
      const msg = err?.message || t('uni_delete_fail');
      setError(msg);
    }
  };

  const startEdit = (uni) => {
    setEditingId(uni.id);
    setEditName(uni.name);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {error && <div style={{ padding: '0.75rem', backgroundColor: 'rgba(239,68,68,0.15)', color: '#ef4444', borderRadius: '8px', fontSize: '0.875rem', border: '1px solid rgba(239,68,68,0.3)' }}>{error}</div>}
      {successMsg && <div style={{ padding: '0.75rem', backgroundColor: 'rgba(16,185,129,0.15)', color: '#10b981', borderRadius: '8px', fontSize: '0.875rem', border: '1px solid rgba(16,185,129,0.3)' }}>{successMsg}</div>}
      
      <form onSubmit={handleAdd} style={{ display: 'flex', gap: '0.5rem' }}>
        <input 
          type="text" 
          placeholder={t('uni_placeholder')} 
          className="input-field" 
          value={newUniName}
          onChange={(e) => setNewUniName(e.target.value)}
          style={{ flex: 1 }}
        />
        <button type="submit" className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Plus size={18} /> {t('uni_add_btn')}
        </button>
      </form>

      {loading ? (
        <div>{t("loading")}</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {universities.map(uni => (
            <div key={uni.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 15px', background: 'rgba(0,0,0,0.1)', borderRadius: '8px' }}>
              
              {editingId === uni.id ? (
                <div style={{ display: 'flex', gap: '0.5rem', flex: 1, marginRight: '1rem' }}>
                  <input 
                    type="text" 
                    className="input-field" 
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    style={{ flex: 1, padding: '5px' }}
                  />
                  <button onClick={() => handleUpdate(uni.id, uni.active)} className="btn btn-primary btn-sm"><Check size={16} /></button>
                  <button onClick={() => setEditingId(null)} className="btn btn-secondary btn-sm"><X size={16} /></button>
                </div>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Building2 size={18} style={{ color: 'var(--color-primary)' }} />
                  <span>{uni.name}</span>
                </div>
              )}

              {editingId !== uni.id && (
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button onClick={() => startEdit(uni)} className="btn btn-secondary btn-sm" title="Edit">
                    <Edit2 size={16} />
                  </button>
                  <button onClick={() => handleDelete(uni.id)} className="btn btn-secondary btn-sm" title={t('action_delete')} style={{ color: 'var(--color-danger)' }}>
                    <Trash2 size={16} />
                  </button>
                </div>
              )}
            </div>
          ))}
          {universities.length === 0 && <div style={{ color: 'var(--text-muted)' }}>{t('uni_empty')}</div>}
        </div>
      )}
    </div>
  );
};

export default UniversityManagement;
