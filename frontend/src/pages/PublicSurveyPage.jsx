import React, { useState, useEffect } from 'react';
import { ClipboardList, Star, CheckCircle } from 'lucide-react';
import api from '../api/axios';
import { useTranslation } from 'react-i18next';

const DEFAULT_SURVEY_SCHEMA = [
  { id: 'surveyId', name: 'surveyId', text: 'Select Survey', type: 'dynamic_select', required: true, isDefault: true },
  { id: 'nationalId', name: 'nationalId', text: 'National ID', type: 'text', required: true, isDefault: true },
  { id: 'rating', name: 'rating', text: 'Rating', type: 'star_rating', required: true, isDefault: true },
  { id: 'comments', name: 'comments', text: 'Comments', type: 'textarea', required: false, isDefault: true }
];

const PublicSurveyPage = () => {
  const { t } = useTranslation();
  const [surveys, setSurveys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const [schema, setSchema] = useState([]);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    const fetchSurveys = async () => {
      try {
        const response = await api.get('/public/forms/surveys');
        if (response && Array.isArray(response.data)) {
          setSurveys(response.data);
        }
      } catch (err) {
        setError(t('pub_survey_load_fail', 'Failed to load surveys.'));
      } finally {
        setLoading(false);
      }
    };
    fetchSurveys();

    const storedSchema = localStorage.getItem('schema_survey');
    let loadedSchema = DEFAULT_SURVEY_SCHEMA;
    if (storedSchema) {
      loadedSchema = JSON.parse(storedSchema);
    } else {
      const oldStored = localStorage.getItem('custom_questions_survey');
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
      } else if (field.type === 'star_rating') {
        initialData[field.name] = 0;
      } else {
        initialData[field.name] = '';
      }
    });
    setFormData(initialData);
  }, []);

  // Update initial selected survey once loaded
  useEffect(() => {
    if (surveys.length > 0 && formData.surveyId === '') {
      setFormData(prev => ({ ...prev, surveyId: surveys[0].id }));
    }
  }, [surveys, formData.surveyId]);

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

  const handleRatingClick = (name, value) => {
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    let validationError = '';
    for (const field of schema) {
      if (field.required) {
        const val = formData[field.name];
        if (field.type === 'star_rating' && val === 0) {
          validationError = `${field.text} is required.`;
          break;
        } else if (field.type === 'checkbox' && (!val || val.length === 0)) {
          validationError = `${field.text} requires at least one selection.`;
          break;
        } else if (val === '' || val === null || val === undefined) {
          validationError = `${field.text} is required.`;
          break;
        }
      }
    }

    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    setError('');
    
    try {
      await api.post('/public/forms/surveys/responses', formData);
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || t('pub_survey_submit_fail', 'Submission failed.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#0f172a', color: 'white' }}>
        <p>{t('pub_survey_loading', 'Loading survey form...')}</p>
      </div>
    );
  }

  if (success) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#0f172a', padding: '1rem', color: '#fff' }}>
        <div style={{ backgroundColor: 'rgba(255,255,255,0.05)', backdropFilter: 'blur(10px)', padding: '3rem', borderRadius: '1rem', border: '1px solid rgba(255,255,255,0.1)', textAlign: 'center', maxWidth: '500px', width: '100%', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)' }}>
          <CheckCircle size={64} style={{ color: '#10b981', margin: '0 auto 1.5rem auto' }} />
          <h2 style={{ fontSize: '1.875rem', fontWeight: 'bold', marginBottom: '1rem' }}>{t('pub_survey_thank_you', 'Thank You!')}</h2>
          <p style={{ color: '#9ca3af', marginBottom: '2rem' }}>
            {t('pub_survey_success_msg', 'Your feedback has been submitted successfully. We appreciate your input.')}
          </p>
          <button onClick={() => { setSuccess(false); window.location.reload(); }} style={{ padding: '0.75rem 1.5rem', backgroundColor: '#8b5cf6', color: 'white', borderRadius: '0.5rem', border: 'none', fontWeight: '600', cursor: 'pointer', transition: 'background-color 0.2s' }}>
            {t('pub_survey_another', 'Submit Another')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#0f172a', padding: '2rem 1rem', color: '#fff' }}>
      <div style={{ backgroundColor: 'rgba(255,255,255,0.03)', backdropFilter: 'blur(16px)', padding: '3rem', borderRadius: '1.25rem', border: '1px solid rgba(255,255,255,0.08)', maxWidth: '600px', width: '100%', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)' }}>
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '72px', height: '72px', borderRadius: '50%', backgroundColor: 'rgba(139, 92, 246, 0.15)', color: '#8b5cf6', marginBottom: '1.25rem' }}>
            <ClipboardList size={36} />
          </div>
          <h1 style={{ fontSize: '2rem', fontWeight: '800', letterSpacing: '-0.025em' }}>{t('pub_survey_title', 'Event Feedback')}</h1>
          <p style={{ color: '#94a3b8', marginTop: '0.5rem', fontSize: '1.1rem' }}>{t('pub_survey_subtitle', 'We value your feedback to help us improve.')}</p>
        </div>

        {error && (
          <div style={{ padding: '1rem', backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', borderRadius: '0.5rem', marginBottom: '1.5rem', fontSize: '0.875rem', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {schema.map(field => (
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
                  onFocus={(e) => e.target.style.borderColor = '#8b5cf6'}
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
                  onFocus={(e) => e.target.style.borderColor = '#8b5cf6'}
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
                  onFocus={(e) => e.target.style.borderColor = '#8b5cf6'}
                  onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                >
                  <option value="" disabled>Select {field.text}</option>
                  {field.choices && field.choices.map((c, i) => <option key={i} value={c}>{c}</option>)}
                </select>
              )}

              {field.type === 'dynamic_select' && field.name === 'surveyId' && (
                <select
                  name={field.name}
                  value={formData[field.name] || ''}
                  onChange={handleChange}
                  required={field.required}
                  style={{ width: '100%', padding: '0.875rem', backgroundColor: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '0.5rem', color: 'white', outline: 'none', transition: 'border-color 0.2s', appearance: 'none' }}
                  onFocus={(e) => e.target.style.borderColor = '#8b5cf6'}
                  onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                >
                  <option value="" disabled>Select {field.text}</option>
                  {surveys.length === 0 && <option value="" disabled>No surveys available</option>}
                  {surveys.map(s => <option key={s.id} value={s.id}>{s.title}</option>)}
                </select>
              )}

              {field.type === 'star_rating' && (
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      size={32}
                      style={{
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                        color: star <= (formData[field.name] || 0) ? '#f59e0b' : 'rgba(255,255,255,0.2)',
                        fill: star <= (formData[field.name] || 0) ? '#f59e0b' : 'transparent'
                      }}
                      onClick={() => handleRatingClick(field.name, star)}
                    />
                  ))}
                </div>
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
                        style={{ width: '1.25rem', height: '1.25rem', accentColor: '#8b5cf6', cursor: 'pointer' }}
                      />
                      {choice}
                    </label>
                  ))}
                </div>
              )}
            </div>
          ))}

          <button type="submit" disabled={submitting}
            style={{ width: '100%', padding: '1rem', backgroundColor: '#8b5cf6', color: 'white', border: 'none', borderRadius: '0.75rem', fontWeight: 'bold', fontSize: '1rem', marginTop: '1rem', cursor: submitting ? 'not-allowed' : 'pointer', opacity: submitting ? 0.7 : 1, transition: 'background-color 0.2s', boxShadow: '0 4px 6px -1px rgba(139, 92, 246, 0.5)' }}
            onMouseEnter={(e) => { if(!submitting) e.target.style.backgroundColor = '#7c3aed'; }}
            onMouseLeave={(e) => { if(!submitting) e.target.style.backgroundColor = '#8b5cf6'; }}
          >
            {submitting ? t('pub_survey_submitting', 'Submitting...') : t('pub_survey_submit', 'Submit Feedback')}
          </button>
        </form>
      </div>
    </div>
  );
};

export default PublicSurveyPage;
