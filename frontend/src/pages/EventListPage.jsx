import React, { useState, useEffect } from 'react';
import { getEvents, searchEvents, deleteEvent } from '../api/events';
import { useDebounce } from '../hooks/useDebounce';
import { Search, Plus, Trash2, Edit } from 'lucide-react';
import EventForm from '../components/events/EventForm';
import { useTranslation } from 'react-i18next';

const EventListPage = () => {
  const [events, setEvents] = useState([]);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebounce(searchQuery, 500);
  const { t } = useTranslation();

  const [showForm, setShowForm] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);

  const fetchEvents = async (page = 0, query = '') => {
    setLoading(true);

    try {
      const res = query
        ? await searchEvents(query, page)
        : await getEvents(page);

      console.log("Events API Response:", res);

      let list = [];
      let total = 0;
      let pages = 0;
      let current = 0;

      if (res.success && res.data) {
        if (Array.isArray(res.data)) {
          list = res.data;
          total = res.totalElements || list.length;
          pages = res.totalPages || 1;
          current = res.currentPage || 0;
        } else {
          list = res.data.content || [];
          total = res.data.totalElements ?? res.totalElements ?? list.length;
          pages = res.data.totalPages ?? res.totalPages ?? 1;
          current = res.data.number ?? res.currentPage ?? 0;
        }
      } else if (Array.isArray(res)) {
        list = res;
        total = list.length;
        pages = 1;
        current = 0;
      }

      console.log("Events List:", list);

      setEvents(list);
      setTotalElements(total);
      setTotalPages(pages);
      setCurrentPage(current);
    } catch (error) {
      console.error("Failed to fetch events", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents(0, debouncedSearch);
  }, [debouncedSearch]);

  const handlePageChange = (newPage) => {
    if (newPage >= 0 && newPage < totalPages) {
      fetchEvents(newPage, debouncedSearch);
    }
  };

  const handleSuccess = () => {
    setShowForm(false);
    setSelectedEvent(null);
    fetchEvents(0, debouncedSearch);
  };

  const handleDelete = async (id) => {
    if (!window.confirm(t("event_delete_confirm"))) return;

    try {
      await deleteEvent(id);
      fetchEvents(currentPage, debouncedSearch);
    } catch (error) {
      console.error("Delete failed", error);
    }
  };

  const openEdit = (event) => {
    setSelectedEvent(event);
    setShowForm(true);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h1 style={{ fontSize: "1.875rem", fontWeight: 600 }}>{t("events")}</h1>
          <p>{t("event_manage_total")} {totalElements}</p>
        </div>

        <button
          className="btn btn-primary"
          onClick={() => {
            setSelectedEvent(null);
            setShowForm(true);
          }}
        >
          <Plus size={18} /> {t("event_create")}
        </button>
      </div>

      <div className="glass-panel" style={{ padding: "1.5rem" }}>
        <div style={{ marginBottom: "1rem", width: 300, position: "relative" }}>
          <Search
            size={18}
            style={{
              position: "absolute",
              left: 12,
              top: "50%",
              transform: "translateY(-50%)",
            }}
          />

          <input
            className="input-field"
            placeholder={t("search_placeholder")}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ paddingLeft: "2.5rem" }}
          />
        </div>

        {loading ? (
          <div style={{ textAlign: "center", padding: "3rem", color: 'var(--text-secondary)' }}>
            {t("loading")}
          </div>
        ) : (
          <div><table className="table-responsive" style={{ width: "100%", borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                <th style={{ padding: '1rem 0.5rem', fontWeight: '500' }}>{t("table_name")}</th>
                <th style={{ padding: '1rem 0.5rem', fontWeight: '500' }}>{t("table_dates")}</th>
                <th style={{ padding: '1rem 0.5rem', fontWeight: '500' }}>{t("table_status")}</th>
                <th style={{ padding: '1rem 0.5rem', fontWeight: '500', textAlign: 'right' }}>{t("table_actions")}</th>
              </tr>
            </thead>

            <tbody>
              {events.length > 0 ? (
                events.map((e) => (
                  <tr key={e.id} style={{ borderBottom: '1px solid var(--border-color-light)' }}>
                    <td style={{ padding: '1rem 0.5rem' }}>
                      <div style={{ fontWeight: '500' }}>{e.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>{e.description}</div>
                    </td>

                    <td style={{ padding: '1rem 0.5rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                      <div>{new Date(e.startDate).toLocaleDateString()}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{t("date_to")} {new Date(e.endDate).toLocaleDateString()}</div>
                    </td>

                    <td style={{ padding: '1rem 0.5rem' }}>
                      <span style={{
                        padding: '0.25rem 0.75rem',
                        borderRadius: '9999px',
                        fontSize: '0.75rem',
                        fontWeight: '500',
                        backgroundColor: e.status === 'ACTIVE' ? 'rgba(16,185,129,0.15)' : 'rgba(156,163,175,0.15)',
                        color: e.status === 'ACTIVE' ? '#10b981' : '#9ca3af'
                      }}>
                        {e.status}
                      </span>
                    </td>

                    <td style={{ padding: '1rem 0.5rem', textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                        <button className="btn btn-secondary" style={{ padding: '0.5rem' }} onClick={() => openEdit(e)} title={t("action_edit")}>
                          <Edit size={16} />
                        </button>
                        <button className="btn btn-secondary" style={{ padding: '0.5rem', color: 'var(--color-error)' }} onClick={() => handleDelete(e.id)} title={t("action_delete")}>
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" style={{ textAlign: "center", padding: "3rem", color: 'var(--text-muted)' }}>
                    {t("event_no_found")}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          </div>
        )}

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
      </div>

      {showForm && (
        <EventForm
          event={selectedEvent}
          onClose={() => {
            setShowForm(false);
            setSelectedEvent(null);
          }}
          onSuccess={handleSuccess}
        />
      )}
    </div>
  );
};

export default EventListPage;