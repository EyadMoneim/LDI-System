import React, { useState, useEffect } from 'react';
import { getSurveys, getSurveyResponses, createSurvey } from '../api/surveys';
import { ClipboardList, Star, MessageSquare, Plus, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const SurveyListPage = () => {
  const { t } = useTranslation();
  const [surveys, setSurveys] = useState([]);
  const [selectedSurvey, setSelectedSurvey] = useState(null);
  const [responses, setResponses] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showAddModal, setShowAddModal] = useState(false);
  const [newSurvey, setNewSurvey] = useState({ title: '', description: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchSurveys();
  }, []);

  const fetchSurveys = async () => {
    try {
      const res = await getSurveys();
      if (res.success) {
        setSurveys(res.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectSurvey = async (survey) => {
    setSelectedSurvey(survey);
    try {
      const res = await getSurveyResponses(survey.id);
      if (res.success) {
        setResponses(res.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateSurvey = async (e) => {
    e.preventDefault();
    if (!newSurvey.title) return;
    setSubmitting(true);
    try {
      await createSurvey(newSurvey);
      setShowAddModal(false);
      setNewSurvey({ title: '', description: '' });
      fetchSurveys();
    } catch (err) {
      console.error(err);
      alert(t('survey_create_fail'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div>{t('survey_loading')}</div>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="page-header">
        <div>
          <h1 style={{ fontSize: '1.875rem', fontWeight: '600', marginBottom: '0.5rem' }}>{t('survey_title')}</h1>
          <p style={{ color: 'var(--text-secondary)' }}>{t('survey_subtitle')}</p>
        </div>
        <button 
          className="btn btn-primary"
          onClick={() => setShowAddModal(true)}
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
        >
          <Plus size={20} /> {t('survey_add_btn')}
        </button>
      </div>

      <div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1.5rem' }}>
        {/* Survey List */}
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1.125rem', fontWeight: '500', marginBottom: '1rem' }}>{t('survey_active')}</h3>
          {surveys.length === 0 ? (
             <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem 0' }}>{t('survey_no_found')}</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {surveys.map(survey => (
                <div 
                  key={survey.id} 
                  onClick={() => handleSelectSurvey(survey)}
                  style={{
                    padding: '1rem',
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: selectedSurvey?.id === survey.id ? 'rgba(255, 255, 255, 0.1)' : 'rgba(255, 255, 255, 0.02)',
                    cursor: 'pointer',
                    border: `1px solid ${selectedSurvey?.id === survey.id ? 'var(--color-primary)' : 'var(--border-color)'}`,
                    transition: 'all 0.2s'
                  }}
                >
                  <div style={{ fontWeight: '500', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <ClipboardList size={16} color="var(--color-primary)" />
                    {survey.title}
                  </div>
                  {survey.description && (
                    <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                      {survey.description}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Survey Responses */}
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          {selectedSurvey ? (
            <>
              <div className="page-header" style={{ marginBottom: '1.5rem' }}>
                <h3 style={{ fontSize: '1.125rem', fontWeight: '500' }}>{selectedSurvey.title} - {t('survey_responses')}</h3>
                <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{t('survey_total')} {responses.length}</div>
              </div>
              
              {responses.length === 0 ? (
                 <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem 0' }}>{t('survey_no_responses')}</div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {responses.map(response => (
                    <div key={response.id} style={{ 
                      padding: '1rem', 
                      backgroundColor: 'rgba(255, 255, 255, 0.02)', 
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--border-color)'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                        <div style={{ fontWeight: '500' }}>{response.participantName}</div>
                        <div style={{ display: 'flex', gap: '2px', color: '#fbbf24' }}>
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} size={14} fill={i < response.rating ? 'currentColor' : 'none'} />
                          ))}
                        </div>
                      </div>
                      {response.comments && (
                        <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
                          <MessageSquare size={14} style={{ marginTop: '2px', flexShrink: 0 }} />
                          {response.comments}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
              {t('survey_select_view')}
            </div>
          )}
        </div>
      </div>

      {/* Add Survey Modal */}
      {showAddModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 1000
        }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '500px', padding: '2rem', position: 'relative' }}>
            <button 
              onClick={() => setShowAddModal(false)}
              style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
            >
              <X size={24} />
            </button>
            
            <h2 style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '1.5rem' }}>{t('survey_create_title')}</h2>
            
            <form onSubmit={handleCreateSurvey} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>{t('survey_title_label')}</label>
                <input 
                  type="text" 
                  className="input-field" 
                  value={newSurvey.title}
                  onChange={(e) => setNewSurvey({...newSurvey, title: e.target.value})}
                  required
                  placeholder={t('survey_title_placeholder')}
                />
              </div>
              
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>{t('survey_desc_label')}</label>
                <textarea 
                  className="input-field" 
                  value={newSurvey.description}
                  onChange={(e) => setNewSurvey({...newSurvey, description: e.target.value})}
                  rows={4}
                  placeholder={t('survey_desc_placeholder')}
                />
              </div>
              
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
                <button 
                  type="button" 
                  className="btn btn-secondary"
                  onClick={() => setShowAddModal(false)}
                >
                  {t('survey_cancel')}
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  disabled={submitting || !newSurvey.title}
                >
                  {submitting ? t('survey_creating') : t('survey_create_btn')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SurveyListPage;
