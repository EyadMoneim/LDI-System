import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { CheckCircle2, Ticket } from 'lucide-react';
import api from '../api/axios';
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

const PublicFormPage = () => {
  const { t } = useTranslation();
  const [schema, setSchema] = useState([]);
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [universities, setUniversities] = useState([]);

  useEffect(() => {
    const fetchUniversities = async () => {
      try {
        const res = await axios.get(`${api.defaults.baseURL}/public/forms/universities`);
        if (res.data && res.data.data) {
          setUniversities(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load universities', err);
      }
    };
    fetchUniversities();

    const storedSchema = localStorage.getItem('schema_registration');
    let loadedSchema = DEFAULT_REGISTRATION_SCHEMA;
    if (storedSchema) {
      loadedSchema = JSON.parse(storedSchema);
    } else {
      const oldStored = localStorage.getItem('custom_questions_registration');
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
        loadedSchema = [...loadedSchema, ...mappedOld];
      }
    }
    setSchema(loadedSchema);
    
    const initialData = {};
    loadedSchema.forEach(field => {
      if (field.type === 'checkbox') {
        initialData[field.name] = [];
      } else if (field.type === 'select' && field.choices && field.choices.length > 0) {
        initialData[field.name] = field.choices[0];
      } else {
        initialData[field.name] = '';
      }
    });
    setFormData(initialData);
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleCheckboxChange = (name, choice, isChecked) => {
    const current = formData[name] || [];
    if (isChecked) {
      setFormData({ ...formData, [name]: [...current, choice] });
    } else {
      setFormData({ ...formData, [name]: current.filter(c => c !== choice) });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const response = await axios.post(`${api.defaults.baseURL}/public/forms/register`, formData);
      if (response.data?.success) {
        setSuccess(true);
      } else {
        setError(response.data?.message || t('pub_reg_failed', 'Registration failed.'));
      }
    } catch (err) {
      setError(err.response?.data?.message || t('pub_reg_error', 'An error occurred during registration.'));
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#0f172a', padding: '1rem', color: '#fff' }}>
        <div style={{ backgroundColor: 'rgba(255,255,255,0.05)', backdropFilter: 'blur(10px)', padding: '3rem', borderRadius: '1rem', border: '1px solid rgba(255,255,255,0.1)', textAlign: 'center', maxWidth: '500px', width: '100%', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)' }}>
          <CheckCircle2 size={64} style={{ color: '#10b981', margin: '0 auto 1.5rem auto' }} />
          <h2 style={{ fontSize: '1.875rem', fontWeight: 'bold', marginBottom: '1rem' }}>{t('pub_reg_success_title', 'Registration Successful!')}</h2>
          <p style={{ color: '#9ca3af', marginBottom: '2rem' }}>
            {t('pub_reg_success_msg', 'Your registration has been submitted successfully.')}
          </p>
          <button onClick={() => { setSuccess(false); window.location.reload(); }} style={{ padding: '0.75rem 1.5rem', backgroundColor: '#3b82f6', color: 'white', borderRadius: '0.5rem', border: 'none', fontWeight: '600', cursor: 'pointer', transition: 'background-color 0.2s' }}>
            {t('pub_reg_another', 'Register Another')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#0f172a', padding: '2rem 1rem', color: '#fff' }}>
      <div style={{ backgroundColor: 'rgba(255,255,255,0.03)', backdropFilter: 'blur(16px)', padding: '3rem', borderRadius: '1.25rem', border: '1px solid rgba(255,255,255,0.08)', maxWidth: '600px', width: '100%', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)' }}>
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '72px', height: '72px', borderRadius: '50%', backgroundColor: 'rgba(59, 130, 246, 0.15)', color: '#3b82f6', marginBottom: '1.25rem' }}>
            <Ticket size={36} />
          </div>
          <h1 style={{ fontSize: '2rem', fontWeight: '800', letterSpacing: '-0.025em' }}>{t('pub_reg_title', 'Event Registration')}</h1>
          <p style={{ color: '#94a3b8', marginTop: '0.5rem', fontSize: '1.1rem' }}>{t('pub_reg_subtitle', 'Fill out the form below to secure your spot.')}</p>
        </div>

        {error && (
          <div style={{ padding: '1rem', backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', borderRadius: '0.5rem', marginBottom: '1.5rem', fontSize: '0.875rem', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {schema.map(field => {
            return (
              <div key={field.id} style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <label style={{ fontSize: '0.9rem', fontWeight: '500', color: '#cbd5e1' }}>
                  {field.text} {field.required && <span style={{ color: '#ef4444' }}>*</span>}
                </label>
                
                {field.type === 'textarea' && (
                  <textarea
                    name={field.name}
                    value={formData[field.name] || ''}
                    onChange={handleChange}
                    required={field.required}
                    rows={4}
                    style={{ width: '100%', padding: '0.875rem', backgroundColor: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '0.5rem', color: 'white', resize: 'vertical', outline: 'none', transition: 'border-color 0.2s' }}
                    onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                    onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                  />
                )}

                {(field.type === 'text' || field.type === 'email' || field.type === 'number') && (
                  <input
                    type={field.type}
                    name={field.name}
                    value={formData[field.name] || ''}
                    onChange={handleChange}
                    required={field.required}
                    style={{ width: '100%', padding: '0.875rem', backgroundColor: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '0.5rem', color: 'white', outline: 'none', transition: 'border-color 0.2s' }}
                    onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                    onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                  />
                )}

                {field.type === 'select' && (
                  <select
                    name={field.name}
                    value={formData[field.name] || ''}
                    onChange={handleChange}
                    required={field.required}
                    style={{ width: '100%', padding: '0.875rem', backgroundColor: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '0.5rem', color: 'white', outline: 'none', transition: 'border-color 0.2s', appearance: 'none' }}
                    onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                    onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                  >
                    <option value="" disabled>Select {field.text}</option>
                    {field.choices && field.choices.map((c, i) => <option key={i} value={c}>{c}</option>)}
                  </select>
                )}

                {field.type === 'dynamic_select' && field.name === 'university' && (
                  <select
                    name={field.name}
                    value={formData[field.name] || ''}
                    onChange={handleChange}
                    required={field.required}
                    style={{ width: '100%', padding: '0.875rem', backgroundColor: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '0.5rem', color: 'white', outline: 'none', transition: 'border-color 0.2s', appearance: 'none' }}
                    onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                    onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                  >
                    <option value="" disabled>Select {field.text}</option>
                    {universities.map(uni => <option key={uni.id} value={uni.name}>{uni.name}</option>)}
                  </select>
                )}

                {field.type === 'checkbox' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.5rem' }}>
                    {field.choices && field.choices.map((choice, i) => (
                      <label key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: '#cbd5e1', fontSize: '0.9rem', cursor: 'pointer' }}>
                        <input 
                          type="checkbox" 
                          name={field.name} 
                          value={choice}
                          checked={(formData[field.name] || []).includes(choice)}
                          onChange={(e) => handleCheckboxChange(field.name, choice, e.target.checked)}
                          style={{ width: '1.25rem', height: '1.25rem', accentColor: '#3b82f6', cursor: 'pointer' }}
                        />
                        {choice}
                      </label>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          <button type="submit" disabled={loading}
            style={{ width: '100%', padding: '1rem', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '0.75rem', fontWeight: 'bold', fontSize: '1rem', marginTop: '1rem', cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1, transition: 'background-color 0.2s', boxShadow: '0 4px 6px -1px rgba(59, 130, 246, 0.5)' }}
            onMouseEnter={(e) => { if(!loading) e.target.style.backgroundColor = '#2563eb'; }}
            onMouseLeave={(e) => { if(!loading) e.target.style.backgroundColor = '#3b82f6'; }}
          >
            {loading ? t('pub_reg_submitting', 'Submitting...') : t('pub_reg_submit', 'Submit Registration')}
          </button>
        </form>
      </div>
    </div>
  );
};

export default PublicFormPage;
