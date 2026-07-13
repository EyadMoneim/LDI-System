import React, { useEffect, useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import {
  getSurveyQuestions,
  createSurveyQuestion,
  updateSurveyQuestion,
  deleteSurveyQuestion,
} from "../../api/settings";
import { getSurveys } from "../../api/surveys";
import { useTranslation } from "react-i18next";

const SurveyQuestionManagement = () => {
  const { t } = useTranslation();
  const [surveys, setSurveys] = useState([]);
  const [selectedSurveyId, setSelectedSurveyId] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loadingSurveys, setLoadingSurveys] = useState(true);
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [questionText, setQuestionText] = useState("");
  const [editingQuestionId, setEditingQuestionId] = useState(null);

  useEffect(() => {
    loadSurveys();
  }, []);

  useEffect(() => {
    if (selectedSurveyId) {
      loadQuestions(selectedSurveyId);
    } else {
      setQuestions([]);
    }
  }, [selectedSurveyId]);

  const loadSurveys = async () => {
    try {
      setLoadingSurveys(true);
      const res = await getSurveys();
      const data = res.success ? res.data : [];
      setSurveys(data);
      if (data.length > 0) {
        setSelectedSurveyId(data[0].id);
      }
    } catch (err) {
      console.error(err);
      setError(t("survey_question_load_error"));
    } finally {
      setLoadingSurveys(false);
    }
  };

  const loadQuestions = async (surveyId) => {
    try {
      setLoadingQuestions(true);
      const res = await getSurveyQuestions(surveyId);
      const data = res?.success ? res.data : [];
      setQuestions(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      setError(t("survey_question_load_error"));
    } finally {
      setLoadingQuestions(false);
    }
  };

  const handleSurveyChange = (event) => {
    setSelectedSurveyId(Number(event.target.value));
    setEditingQuestionId(null);
    setQuestionText("");
    setError("");
  };

  const startEditing = (question) => {
    setEditingQuestionId(question.id);
    setQuestionText(question.text);
    setError("");
  };

  const resetForm = () => {
    setEditingQuestionId(null);
    setQuestionText("");
    setError("");
  };

  const handleSaveQuestion = async (event) => {
    event.preventDefault();
    if (!selectedSurveyId || !questionText.trim()) {
      setError(t("survey_question_save_error"));
      return;
    }

    setSaving(true);
    try {
      if (editingQuestionId != null) {
        const res = await updateSurveyQuestion(selectedSurveyId, editingQuestionId, {
          text: questionText.trim(),
        });
        if (!res?.success) {
          throw new Error(res?.message || t("survey_question_save_error"));
        }
        await loadQuestions(selectedSurveyId);
        resetForm();
        alert(t("survey_question_update_success"));
      } else {
        const res = await createSurveyQuestion(selectedSurveyId, {
          text: questionText.trim(),
        });
        if (!res?.success) {
          throw new Error(res?.message || t("survey_question_save_error"));
        }
        await loadQuestions(selectedSurveyId);
        resetForm();
        alert(t("survey_question_create_success"));
      }
    } catch (err) {
      console.error(err);
      setError(err?.message || (typeof err === "string" ? err : t("survey_question_save_error")));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (questionId) => {
    if (!window.confirm(t("survey_question_delete_confirm"))) {
      return;
    }

    try {
      setSaving(true);
      await deleteSurveyQuestion(selectedSurveyId, questionId);
      await loadQuestions(selectedSurveyId);
      if (editingQuestionId === questionId) {
        resetForm();
      }
      alert(t("survey_question_delete_success"));
    } catch (err) {
      console.error(err);
      setError(err.message || t("survey_question_save_error"));
    } finally {
      setSaving(false);
    }
  };

  const selectedSurvey = surveys.find((survey) => survey.id === selectedSurveyId);

  return (
    <div>
      <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem", marginBottom: "1rem" }}>
          <div style={{ flex: "1 1 300px", minWidth: "250px" }}>
            <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "600" }}>
              {t("survey_question_select_survey")}
            </label>
            <select
              value={selectedSurveyId || ""}
              onChange={handleSurveyChange}
              disabled={loadingSurveys}
              style={{
                width: "100%",
                padding: "10px 12px",
                borderRadius: "10px",
                border: "1px solid var(--border-color)",
                background: "var(--bg-primary)",
                color: "var(--text-primary)",
              }}
            >
              {surveys.map((survey) => (
                <option key={survey.id} value={survey.id}>
                  {survey.title}
                </option>
              ))}
            </select>
          </div>

          <div style={{ flex: "1 1 320px", minWidth: "250px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <div style={{ fontSize: "0.95rem", color: "var(--text-secondary)", marginBottom: "0.25rem" }}>
                  {selectedSurvey?.title || t("survey_question_no_surveys")}
                </div>
                <div style={{ color: "var(--text-secondary)", fontSize: "0.85rem" }}>
                  {selectedSurvey?.description || ""}
                </div>
              </div>
            </div>
          </div>
        </div>

        {error && (
          <div style={{ color: "#dc2626", marginBottom: "1rem" }}>{error}</div>
        )}

        {loadingQuestions ? (
          <div>{t("loading")}</div>
        ) : !selectedSurvey ? (
          <div>{t("survey_question_no_surveys")}</div>
        ) : (
          <>
            <div style={{ marginBottom: "1rem" }}>
              <h3 style={{ margin: 0, marginBottom: "0.75rem" }}>{t("survey_question_text_label")}</h3>
              {questions.length === 0 ? (
                <div style={{ color: "var(--text-muted)" }}>{t("survey_question_empty")}</div>
              ) : (
                <div style={{ display: "grid", gap: "0.75rem" }}>
                  {questions.map((question) => (
                    <div
                      key={question.id}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        padding: "14px",
                        borderRadius: "12px",
                        background: "var(--bg-panel)",
                        border: "1px solid var(--border-color)",
                      }}
                    >
                      <div>{question.text}</div>
                      <div style={{ display: "flex", gap: "8px" }}>
                        <button
                          type="button"
                          onClick={() => startEditing(question)}
                          style={iconButton}
                          title={t("action_edit")}
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(question.id)}
                          style={{ ...iconButton, color: "#dc2626" }}
                          title={t("action_delete")}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <form onSubmit={handleSaveQuestion} style={{ display: "grid", gap: "1rem" }}>
              <div>
                <h4 style={{ margin: 0, marginBottom: "0.75rem" }}>
                  {editingQuestionId ? t("survey_question_edit_title") : t("survey_question_add_title")}
                </h4>
              </div>

              <div>
                <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "600" }}>
                  {t("survey_question_text_label")}
                </label>
                <textarea
                  rows={3}
                  value={questionText}
                  onChange={(e) => setQuestionText(e.target.value)}
                  placeholder={t("survey_question_text_placeholder")}
                  style={{
                    width: "100%",
                    padding: "12px",
                    borderRadius: "10px",
                    border: "1px solid var(--border-color)",
                    background: "var(--bg-primary)",
                    color: "var(--text-primary)",
                    minHeight: "90px",
                  }}
                />
              </div>

              <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", justifyContent: "flex-end" }}>
                {editingQuestionId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="btn btn-secondary"
                    style={{ minWidth: "120px" }}
                  >
                    {t("survey_question_cancel")}
                  </button>
                )}
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={saving || !questionText.trim()}
                  style={{ minWidth: "140px", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "0.5rem" }}
                >
                  <Plus size={16} />
                  {editingQuestionId ? t("survey_question_update_btn") : t("survey_question_add_btn")}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
};

const iconButton = {
  border: "1px solid var(--border-color)",
  background: "transparent",
  borderRadius: "8px",
  padding: "8px",
  cursor: "pointer",
  color: "var(--text-primary)",
};

export default SurveyQuestionManagement;
