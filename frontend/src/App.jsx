import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AuthProvider } from './auth/AuthContext';
import { ProtectedRoute } from './auth/ProtectedRoute';
import { IndexRedirector } from './auth/IndexRedirector';
import Layout from './components/layout/Layout';
import LoginPage from './pages/LoginPage';

import ParticipantListPage from './pages/ParticipantListPage';
import RoomListPage from './pages/RoomListPage';
import ScannerPage from './pages/ScannerPage';
import DashboardPage from './pages/DashboardPage';
import EventListPage from './pages/EventListPage';
import MealListPage from './pages/MealListPage';
import ActivityListPage from './pages/ActivityListPage';
import SurveyListPage from './pages/SurveyListPage';
import UserListPage from './pages/UserListPage';
import SettingsPage from './pages/SettingsPage';
import ReportPage from './pages/ReportPage';
import AdminFormsPage from './pages/AdminFormsPage';
import PublicFormPage from './pages/PublicFormPage';
import QrDisplayPage from './pages/QrDisplayPage';
import PublicSurveyPage from './pages/PublicSurveyPage';


// Placeholder pages for initial routing setup
const UnauthorizedPage = () => {
  const { t } = useTranslation();
  return <div><h2>{t("unauthorized_title")}</h2><p>{t("unauthorized_message")}</p></div>;
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/unauthorized" element={<UnauthorizedPage />} />
          <Route path="/register/:eventId" element={<PublicFormPage />} />
          <Route path="/survey" element={<PublicSurveyPage />} />
          
          {/* Protected Routes inside Layout */}
          <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            <Route index element={<IndexRedirector />} />
            
            <Route path="dashboard" element={
              <ProtectedRoute requiredPermission="DASHBOARD">
                <DashboardPage />
              </ProtectedRoute>
            } />
            
            <Route path="events" element={
              <ProtectedRoute requiredPermission="MANAGE_EVENTS">
                <EventListPage />
              </ProtectedRoute>
            } />
            
            <Route path="participants" element={
              <ProtectedRoute requiredPermission="MANAGE_PARTICIPANTS">
                <ParticipantListPage />
              </ProtectedRoute>
            } />
            
            <Route path="rooms" element={
              <ProtectedRoute requiredPermission="MANAGE_ROOMS">
                <RoomListPage />
              </ProtectedRoute>
            } />
            
            <Route path="scanner" element={
              <ProtectedRoute requiredPermission="SCAN_WRITE">
                <ScannerPage />
              </ProtectedRoute>
            } />

            <Route path="meals" element={
              <ProtectedRoute requiredPermission="MANAGE_MEALS">
                <MealListPage />
              </ProtectedRoute>
            } />

            <Route path="activities" element={
              <ProtectedRoute requiredPermission="MANAGE_ACTIVITIES">
                <ActivityListPage />
              </ProtectedRoute>
            } />

            <Route path="surveys" element={
              <ProtectedRoute requiredPermission="MANAGE_SURVEYS">
                <SurveyListPage />
              </ProtectedRoute>
            } />
            
            <Route path="users" element={
              <ProtectedRoute requiredPermission="MANAGE_USERS">
                <UserListPage />
              </ProtectedRoute>
            } />

            <Route path="settings" element={
              <ProtectedRoute requiredPermission="SYSTEM_SETTINGS">
                <SettingsPage />
              </ProtectedRoute>
            } />

            <Route path="reports" element={
              <ProtectedRoute requiredPermission="ANALYTICS_READ">
                <ReportPage />
              </ProtectedRoute>
            } />

            <Route path="forms" element={
              <ProtectedRoute requiredPermission="MANAGE_FORMS">
                <AdminFormsPage />
              </ProtectedRoute>
            } />

            <Route path="qr-display" element={
              <ProtectedRoute requiredPermission="MANAGE_QR">
                <QrDisplayPage />
              </ProtectedRoute>
            } />
          </Route>
          


          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
