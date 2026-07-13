import React, { useState, useEffect } from 'react';
import { getParticipants, searchParticipants, deleteParticipant } from '../api/participants';
import { useDebounce } from '../hooks/useDebounce';
import { Users, Search, Plus, Trash2, Edit, Eye, QrCode, FileSpreadsheet } from 'lucide-react';
import ParticipantForm from '../components/participants/ParticipantForm';
import ParticipantDetail from '../components/participants/ParticipantDetail';
import api from '../api/axios';
import { useTranslation } from 'react-i18next';

const ParticipantListPage = () => {
  const [participants, setParticipants] = useState([]);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebounce(searchQuery, 500);
  const { t } = useTranslation();

  const [showForm, setShowForm] = useState(false);
  const [selectedParticipant, setSelectedParticipant] = useState(null);
  const [showDetail, setShowDetail] = useState(false);

  const fetchParticipants = async (page = 0, query = '') => {
    setLoading(true);
    try {
      const res = query 
        ? await searchParticipants(query, page) 
        : await getParticipants(page);
      
      if (res.success) {
        setParticipants(res.data);
        setTotalElements(res.totalElements);
        setTotalPages(res.totalPages);
        setCurrentPage(res.currentPage);
      }
    } catch (error) {
      console.error("Failed to fetch participants", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchParticipants(0, debouncedSearch);
  }, [debouncedSearch]);

  const handlePageChange = (newPage) => {
    if (newPage >= 0 && newPage < totalPages) {
      fetchParticipants(newPage, debouncedSearch);
    }
  };

  const handleRegisterSuccess = () => {
    setShowForm(false);
    fetchParticipants(0, debouncedSearch);
  };

  const handleDelete = async (id) => {
    if (window.confirm(t("participant_delete_confirm"))) {
      try {
        await deleteParticipant(id);
        fetchParticipants(currentPage, debouncedSearch);
      } catch (error) {
        console.error("Failed to delete", error);
      }
    }
  };

  const openDetail = (participant) => {
    setSelectedParticipant(participant);
    setShowDetail(true);
  };

  const openEdit = (participant) => {
    setSelectedParticipant(participant);
    setShowDetail(false);
    setShowForm(true);
  };

  const handleExportExcel = async () => {
    try {
      const data = await api.get('/participants/export', {
        responseType: 'blob'
      });
      
      // The interceptor returns response.data directly, which is the Blob
      const url = window.URL.createObjectURL(new Blob([data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'participants_export.xlsx');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Failed to export", err);
      alert(t("participant_export_failed"));
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="page-header">
        <div>
          <h1 style={{ fontSize: '1.875rem', fontWeight: '600', marginBottom: '0.5rem' }}>{t("participants")}</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
            {t("participant_manage_total")} {totalElements}
          </p>
        </div>
        
        <div className="page-actions">
          <button 
            onClick={handleExportExcel}
            className="btn btn-secondary" 
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          >
            <FileSpreadsheet size={18} /> {t("export_excel")}
          </button>
          <button className="btn btn-primary" onClick={() => {
            setSelectedParticipant(null);
            setShowDetail(false);
            setShowForm(true);
          }} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Plus size={18} /> {t("participant_add")}
          </button>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: '1.5rem' }}>
        <div style={{ display: 'flex', marginBottom: '1.5rem', gap: '1rem' }}>
          <div className="search-container" style={{ position: 'relative' }}>
            <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input 
              type="text" 
              className="input-field" 
              placeholder={t("participant_search_placeholder")}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ paddingLeft: '2.5rem' }}
            />
          </div>
        </div>

        {loading ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>{t("loading")}</div>
        ) : (
          <>
            <div><table className="table-responsive" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                    <th style={{ padding: '1rem 0.5rem', fontWeight: '500' }}>{t("table_name")}</th>
                    <th style={{ padding: '1rem 0.5rem', fontWeight: '500' }}>{t("table_national_id")}</th>
                    <th style={{ padding: '1rem 0.5rem', fontWeight: '500' }}>{t("table_role")}</th>
                    <th style={{ padding: '1rem 0.5rem', fontWeight: '500' }}>{t("table_university")}</th>
                    <th style={{ padding: '1rem 0.5rem', fontWeight: '500' }}>{t("table_no_code")}</th>
                    <th style={{ padding: '1rem 0.5rem', fontWeight: '500' }}>{t("table_room", "Room")}</th>
                    <th style={{ padding: '1rem 0.5rem', fontWeight: '500' }}>{t("table_status")}</th>
                    <th style={{ padding: '1rem 0.5rem', fontWeight: '500', textAlign: 'right' }}>{t("table_actions")}</th>
                  </tr>
                </thead>
                <tbody>
                  {participants.map(p => (
                    <tr key={p.id} style={{ borderBottom: '1px solid var(--border-color-light)' }}>
                      <td style={{ padding: '1rem 0.5rem' }}>
                        <div style={{ fontWeight: '500' }}>{p.fullName}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{p.email}</div>
                      </td>
                      <td style={{ padding: '1rem 0.5rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                        {p.nationalId}
                      </td>
                      <td style={{ padding: '1rem 0.5rem' }}>
                        <span style={{
                          padding: '0.25rem 0.75rem',
                          borderRadius: '9999px',
                          fontSize: '0.75rem',
                          backgroundColor: 'var(--color-primary-light)',
                          color: 'var(--color-primary)',
                          fontWeight: '500'
                        }}>{p.participantRole}</span>
                      </td>
                      <td style={{ padding: '1rem 0.5rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                        {p.university}
                      </td>
                      <td style={{ padding: '1rem 0.5rem', fontFamily: 'monospace', fontSize: '0.875rem' }}>
                        {p.assignedNumber ? `#${p.assignedNumber}` : p.uniqueCode}
                      </td>
                      <td style={{ padding: '1rem 0.5rem', fontWeight: '500', fontSize: '0.875rem', color: p.room?.roomNumber ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                        {p.room?.roomNumber || "-"}
                      </td>
                      <td style={{ padding: '1rem 0.5rem' }}>
                        {p.checkedIn ? (
                          <span style={{ color: 'var(--color-success)', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                            <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--color-success)' }}></span>
                            {t("status_checked_in")}
                          </span>
                        ) : (
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                            <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--text-muted)' }}></span>
                            {t("status_pending")}
                          </span>
                        )}
                      </td>
                      <td style={{ padding: '1rem 0.5rem', textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                          <button onClick={() => openDetail(p)} className="btn btn-secondary" style={{ padding: '0.5rem' }} title={t("action_view_profile")}>
                            <Eye size={16} />
                          </button>
                          <button onClick={() => openEdit(p)} className="btn btn-secondary" style={{ padding: '0.5rem' }} title={t("action_edit")}>
                            <Edit size={16} />
                          </button>
                          <button onClick={() => handleDelete(p.id)} className="btn btn-secondary" style={{ padding: '0.5rem', color: 'var(--color-error)' }} title={t("action_delete")}>
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {participants.length === 0 && (
                    <tr>
                      <td colSpan="7" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                        {t("participant_no_found")}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            
            {/* Pagination */}
            {totalPages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
                <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                  {t("pagination_showing_page")} {currentPage + 1} {t("pagination_of")} {totalPages}
                </span>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button 
                    className="btn btn-secondary" 
                    disabled={currentPage === 0} 
                    onClick={() => handlePageChange(currentPage - 1)}
                  >
                    {t("pagination_previous")}
                  </button>
                  <button 
                    className="btn btn-secondary" 
                    disabled={currentPage === totalPages - 1} 
                    onClick={() => handlePageChange(currentPage + 1)}
                  >
                    {t("pagination_next")}
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {showForm && (
        <ParticipantForm 
          participant={selectedParticipant}
          onClose={() => {
            setShowForm(false);
            setSelectedParticipant(null);
          }} 
          onSuccess={() => {
            setShowForm(false);
            handleRegisterSuccess();
            setSelectedParticipant(null);
          }}
        />
      )}

      {showDetail && selectedParticipant && (
        <ParticipantDetail 
          participant={selectedParticipant} 
          onClose={() => setShowDetail(false)} 
        />
      )}
    </div>
  );
};

export default ParticipantListPage;
