import React from "react";
import { useTranslation } from 'react-i18next';
import {
  User,
  Shield,
  Lock,
  Database,
  HardDrive,
  Settings as SettingsIcon,
} from "lucide-react";
import RoleManagement from "../components/settings/RoleManagement";
import PermissionMatrix from "../components/settings/PermissionMatrix";
import UserRoleAssignment from "../components/settings/UserRoleAssignment";
import SecuritySettings from "../components/settings/SecuritySettings";
import DatabaseStatus from "../components/settings/DatabaseStatus";
import BackupSettings from "../components/settings/BackupSettings";
import SystemSettings from "../components/settings/SystemSettings";
import SurveyQuestionManagement from "../components/settings/SurveyQuestionManagement";
import UniversityManagement from "../components/settings/UniversityManagement";
import { Building2 } from "lucide-react";

const cardStyle = {
  background: "var(--bg-panel)",
  border: "1px solid var(--border-color)",
  borderRadius: "12px",
  padding: "20px",
  boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
};

const sectionTitle = {
  display: "flex",
  alignItems: "center",
  gap: "10px",
  marginBottom: "15px",
  fontWeight: "600",
  fontSize: "18px",
};

const SettingsPage = () => {
  const { t } = useTranslation();
  return (
    <div
      style={{
        padding: "30px",
        display: "flex",
        flexDirection: "column",
        gap: "25px",
      }}
    >
      {/* Header */}

      <div>
        <h1
          style={{
            margin: 0,
            fontSize: "32px",
            fontWeight: "700",
          }}
        >
          {t("settings_title")}
        </h1>

        <p
          style={{
            marginTop: "8px",
            color: "gray",
          }}
        >
          {t("settings_subtitle")}
        </p>
      </div>

      {/* Roles */}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr",
          gap: "20px",
        }}
      >
        <div style={cardStyle}>
          <div style={sectionTitle}>
            <Shield size={20} />
            {t("settings_role_management")}
          </div>

          <RoleManagement />
        </div>
      </div>

      {/* Permission Matrix */}

      <div style={cardStyle}>
        <div style={sectionTitle}>
          <Lock size={20} />
          {t("settings_permission_matrix")}
        </div>

        <PermissionMatrix />
      </div>

      {/* User Role Assignment */}

      <div style={cardStyle}>
        <div style={sectionTitle}>
          <User size={20} />
          {t("settings_user_role_assignment")}
        </div>

        <UserRoleAssignment />
      </div>

      {/* Survey Question Management */}

      <div style={cardStyle}>
        <div style={sectionTitle}>
          <Shield size={20} />
          {t("settings_survey_question_management")}
        </div>

        <SurveyQuestionManagement />
      </div>

      {/* Bottom Cards */}

      <div
        className="responsive-grid"
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr 1fr",
          gap: "20px",
        }}
      >
        <div style={cardStyle}>
          <div style={sectionTitle}>
            <Lock size={20} />
            {t("settings_security")}
          </div>

          <SecuritySettings />
        </div>

        <div style={cardStyle}>
          <div style={sectionTitle}>
            <Database size={20} />
            {t("settings_database")}
          </div>

          <DatabaseStatus />
        </div>

        <div style={cardStyle}>
          <div style={sectionTitle}>
            <HardDrive size={20} />
            {t("settings_backup")}
          </div>

          <BackupSettings />
        </div>
      </div>

      {/* System Settings */}

      <div style={cardStyle}>
        <div style={sectionTitle}>
          <SettingsIcon size={20} />
          {t("settings_general")}
        </div>

        <SystemSettings />
      </div>

      {/* University Management */}
      <div style={cardStyle}>
        <div style={sectionTitle}>
          <Building2 size={20} />
          {t("settings_university")}
        </div>
        <UniversityManagement />
      </div>

    </div>
  );
};

export default SettingsPage;