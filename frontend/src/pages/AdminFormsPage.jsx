import React, { useState, useEffect } from 'react';
import { Copy, Link as LinkIcon, Check, ExternalLink, Edit, X, Plus, Trash2, ArrowUp, ArrowDown, Settings } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const DEFAULT_REGISTRATION_SCHEMA = [
  { id: 'fullName', name: 'fullName', text: 'Full Name', type: 'text', required: true, isDefault: true },
  { id: 'nationalId', name: 'nationalId', text: 'National ID', type: 'text', required: true, isDefault: true },
  { id: 'gender', name: 'gender', text: 'Gender', type: 'select', choices: ['MALE', 'FEMALE'], required: true, isDefault: true },
  { id: 'email', name: 'email', text: 'Email', type: 'email', required: true, isDefault: true },
  { id: 'mobileNumber', name: 'mobileNumber', text: 'Mobile Number', type: 'text', required: true, isDefault: true },
  { id: 'university', name: 'university', text: 'University', type: 'dynamic_select', required: true, isDefault: true },
  { id: 'participantRole', name: 'participantRole', text: 'Participant Role', type: 'select', choices: ['STUDENT', 'SUPERVISOR', 'DRIVER', 'OC'], required: true, isDefault: true }
];

const DEFAULT_SURVEY_SCHEMA = [
  { id: 'surveyId', name: 'surveyId', text: 'Select Survey', type: 'dynamic_select', required: true, isDefault: true },
  { id: 'nationalId', name: 'nationalId', text: 'National ID', type: 'text', required: true, isDefault: true },
  { id: 'rating', name: 'rating', text: 'Rating', type: 'star_rating', required: true, isDefault: true },
  { id: 'comments', name: 'comments', text: 'Comments', type: 'textarea', required: false, isDefault: true }
];

const AdminFormsPage = () => {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);
  const [surveyCopied, setSurveyCopied] = useState(false);
  const formUrl = `${window.location.origin}/register/1`;
  const surveyUrl = `${window.location.origin}/survey`;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentEditType, setCurrentEditType] = useState(''); // 'registration' or 'survey'
  const [schema, setSchema] = useState([]);
  
  const [newField, setNewField] = useState({ text: '', type: 'text', choicesStr: '', required: false });

  const copyToClipboard = (url, type) => {
    navigator.clipboard.writeText(url);
    if (type === 'form') {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } else {
      setSurveyCopied(true);
      setTimeout(() => setSurveyCopied(false), 2000);
    }
  };

  const openEditModal = (type) => {
    setCurrentEditType(type);
    const storedSchema = localStorage.getItem(`schema_${type}`);
    
    if (storedSchema) {
      setSchema(JSON.parse(storedSchema));
    } else {
      // Migrate old custom questions if they exist
      const oldStored = localStorage.getItem(`custom_questions_${type}`);
      const baseSchema = type === 'registration' ? DEFAULT_REGISTRATION_SCHEMA : DEFAULT_SURVEY_SCHEMA;
      
      let merged = [...baseSchema];
      if (oldStored) {
        const oldQuestions = JSON.parse(oldStored);
        const mappedOld = oldQuestions.map(q => ({
          id: `custom_${q.id}`,
          name: `custom_${q.id}`,
          text: q.text,
          type: q.type,
          choices: q.choices || [],
          required: false,
          isDefault: false
        }));
        merged = [...merged, ...mappedOld];
      }
      setSchema(merged);
    }
    
    setNewField({ text: '', type: 'text', choicesStr: '', required: false });
    setIsModalOpen(true);
  };

  const closeEditModal = () => {
    setIsModalOpen(false);
  };

  const addField = () => {
    if (newField.text.trim() !== '') {
      let choices = [];
      if (newField.type === 'checkbox' || newField.type === 'select') {
        choices = newField.choicesStr ? newField.choicesStr.split(',').map(c => c.trim()).filter(c => c !== '') : [];
      }
      const newId = `custom_${Date.now()}`;
      const fieldToAdd = {
        id: newId,
        name: newId,
        text: newField.text,
        type: newField.type,
        choices,
        required: newField.required,
        isDefault: false
      };
      setSchema([...schema, fieldToAdd]);
      setNewField({ text: '', type: 'text', choicesStr: '', required: false });
    }
  };

  const removeField = (id) => {
    setSchema(schema.filter(f => f.id !== id));
  };

  const moveField = (index, direction) => {
    const newSchema = [...schema];
    if (direction === 'up' && index > 0) {
      const temp = newSchema[index - 1];
      newSchema[index - 1] = newSchema[index];
      newSchema[index] = temp;
    } else if (direction === 'down' && index < newSchema.length - 1) {
      const temp = newSchema[index + 1];
      newSchema[index + 1] = newSchema[index];
      newSchema[index] = temp;
    }
    setSchema(newSchema);
  };

  const saveSchema = () => {
    localStorage.setItem(`schema_${currentEditType}`, JSON.stringify(schema));
    closeEditModal();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', position: 'relative' }}>
      <div>
        <h1 style={{ fontSize: '1.875rem', fontWeight: '600', marginBottom: '0.5rem' }}>{t('forms_title', 'Forms')}</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
          {t('forms_subtitle', 'Manage forms')}
        </p>
      </div>

      <div className="glass-panel" style={{ padding: '2rem', maxWidth: '600px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.5rem', margin: 0 }}>
            <LinkIcon size={20} style={{ color: 'var(--color-primary)' }} />
            {t('forms_reg_link', 'Registration Form')}
          </h2>
          <button onClick={() => openEditModal('registration')} className="btn btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem' }}>
            <Settings size={16} /> Builder
          </button>
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
          {t('forms_reg_desc', 'Public registration link')}
        </p>
        
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <input 
            type="text" 
            readOnly 
            value={formUrl}
            className="input-field"
            style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.2)' }}
          />
          <button onClick={() => copyToClipboard(formUrl, 'form')} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            {copied ? <Check size={18} /> : <Copy size={18} />}
            {copied ? t('forms_copied', 'Copied') : t('forms_copy', 'Copy')}
          </button>
          <a href={formUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary" title="Open Form">
            <ExternalLink size={18} />
          </a>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: '2rem', maxWidth: '600px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.5rem', margin: 0 }}>
            <LinkIcon size={20} style={{ color: 'var(--color-primary)' }} />
            {t('forms_survey_link', 'Survey Form')}
          </h2>
          <button onClick={() => openEditModal('survey')} className="btn btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem' }}>
            <Settings size={16} /> Builder
          </button>
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
          {t('forms_survey_desc', 'Public survey link')}
        </p>
        
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <input 
            type="text" 
            readOnly 
            value={surveyUrl}
            className="input-field"
            style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.2)' }}
          />
          <button onClick={() => copyToClipboard(surveyUrl, 'survey')} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            {surveyCopied ? <Check size={18} /> : <Copy size={18} />}
            {surveyCopied ? t('forms_copied', 'Copied') : t('forms_copy', 'Copy')}
          </button>
          <a href={surveyUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary" title="Open Survey Form">
            <ExternalLink size={18} />
          </a>
        </div>
      </div>

      {isModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.9)', backdropFilter: 'blur(10px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '2rem' }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '800px', maxHeight: '90vh', display: 'flex', flexDirection: 'column', gap: '1.5rem', overflow: 'hidden' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.5rem 2rem', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
              <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Edit size={24} style={{ color: 'var(--color-primary)' }}/>
                Form Builder: {currentEditType === 'registration' ? 'Registration' : 'Survey'}
              </h3>
              <button onClick={closeEditModal} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', transition: 'color 0.2s' }} onMouseEnter={(e) => e.target.style.color = 'white'} onMouseLeave={(e) => e.target.style.color = 'var(--text-secondary)'}>
                <X size={28} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', overflowY: 'auto', padding: '0 2rem', flex: 1 }}>
              {schema.map((field, index) => (
                <div key={field.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '0.75rem', transition: 'all 0.2s ease', ':hover': { backgroundColor: 'rgba(255,255,255,0.08)' } }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flex: 1 }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                      <button onClick={() => moveField(index, 'up')} disabled={index === 0} style={{ background: 'none', border: 'none', color: index === 0 ? 'rgba(255,255,255,0.1)' : 'var(--text-secondary)', cursor: index === 0 ? 'default' : 'pointer' }}><ArrowUp size={16} /></button>
                      <button onClick={() => moveField(index, 'down')} disabled={index === schema.length - 1} style={{ background: 'none', border: 'none', color: index === schema.length - 1 ? 'rgba(255,255,255,0.1)' : 'var(--text-secondary)', cursor: index === schema.length - 1 ? 'default' : 'pointer' }}><ArrowDown size={16} /></button>
                    </div>
                    
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', flex: 1 }}>
                      <span style={{ fontWeight: '600', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        {field.text} 
                        {field.required && <span style={{ color: 'var(--color-danger)', fontSize: '1.2rem', lineHeight: '1rem' }}>*</span>}
                      </span>
                      <span style={{ fontSize: '0.8rem', color: 'var(--color-primary)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: '500' }}>
                        {field.type} {(field.type === 'checkbox' || field.type === 'select') && field.choices && field.choices.length > 0 ? `(${field.choices.join(', ')})` : ''}
                      </span>
                    </div>
                  </div>
                  
                  <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <button onClick={() => removeField(field.id)} style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', color: 'var(--color-danger)', cursor: 'pointer', padding: '0.5rem', borderRadius: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s' }} title="Delete Field">
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))}
              {schema.length === 0 && (
                <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                  <p>Form is empty. Add fields below.</p>
                </div>
              )}
            </div>

            <div style={{ padding: '1.5rem 2rem', backgroundColor: 'rgba(0,0,0,0.3)', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
              <h4 style={{ fontSize: '1rem', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Plus size={18} style={{ color: 'var(--color-primary)' }}/> Add New Field</h4>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '1rem', alignItems: 'end' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Field Label</label>
                  <input 
                    type="text" 
                    placeholder="e.g. T-Shirt Size" 
                    className="input-field" 
                    value={newField.text}
                    onChange={(e) => setNewField({ ...newField, text: e.target.value })}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Field Type</label>
                  <select 
                    className="input-field" 
                    value={newField.type}
                    onChange={(e) => setNewField({ ...newField, type: e.target.value })}
                  >
                    <option value="text">Text (Short Answer)</option>
                    <option value="textarea">Textarea (Long Answer)</option>
                    <option value="number">Number</option>
                    <option value="email">Email</option>
                    <option value="checkbox">Multiple Choice (Checkboxes)</option>
                    <option value="select">Dropdown</option>
                    <option value="star_rating">Star Rating</option>
                  </select>
                </div>
                <div style={{ paddingBottom: '0.25rem' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem', cursor: 'pointer' }}>
                    <input type="checkbox" checked={newField.required} onChange={(e) => setNewField({ ...newField, required: e.target.checked })} style={{ transform: 'scale(1.2)' }} />
                    Required Field
                  </label>
                </div>
              </div>

              {(newField.type === 'checkbox' || newField.type === 'select') && (
                <div style={{ marginTop: '1rem' }}>
                  <label style={{ display: 'block', fontSize: '0.8rem', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Choices</label>
                  <input 
                    type="text" 
                    placeholder="Comma-separated choices (e.g. Small, Medium, Large)" 
                    className="input-field" 
                    value={newField.choicesStr}
                    onChange={(e) => setNewField({ ...newField, choicesStr: e.target.value })}
                  />
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.5rem', gap: '1rem' }}>
                <button onClick={addField} className="btn btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.5rem' }}>
                  <Plus size={18} /> Add Field
                </button>
                <button onClick={saveSchema} className="btn btn-primary" style={{ padding: '0.75rem 2rem', fontWeight: 'bold' }}>
                  Save Form Schema
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminFormsPage;
