import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider, CssBaseline } from "@mui/material";
import AppTheme from "./theme/AppTheme";
import { UIProvider } from "./context/UIContext";
import { AuthProvider, useAuth } from "./context/AuthContext";
import CircularProgressLoader from "./components/core/CircularProgressLoader";
import AdminLayout from "./components/layouts/AdminLayout";
import Login from "./views/Auth/Login";
import AdminHome from "./views/Home/AdminHome";
import AdminDashboard from "./views/Dashboard/AdminDashboard";
import UserManagement from "./views/Users/UserManagement";
import LoginAudit from "./views/Audit/LoginAudit";
import MediaLibrary from "./views/Media/MediaLibrary";
import SessionTimeoutModal from "./components/auth/SessionTimeoutModal";

const AdminProtectedRoute = ({ children }) => {
  const { isAuthenticated, isInitialized } = useAuth();
  if (!isInitialized) {
    return (
      <CircularProgressLoader
        message="Restoring secure admin session..."
        minHeight="100vh"
      />
    );
  }
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return (
    <>
      <SessionTimeoutModal />
      <AdminLayout>{children}</AdminLayout>
    </>
  );
};

const PublicAdminRoute = ({ children }) => {
  const { isAuthenticated, isInitialized } = useAuth();
  if (!isInitialized) {
    return (
      <CircularProgressLoader
        message="Restoring secure admin session..."
        minHeight="100vh"
      />
    );
  }
  if (isAuthenticated) {
    return <Navigate to="/home" replace />;
  }
  return children;
};

function App() {
  const theme = AppTheme(14);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <UIProvider>
          <AuthProvider>
            <Routes>
              <Route
                path="/login"
                element={
                  <PublicAdminRoute>
                    <Login />
                  </PublicAdminRoute>
                }
              />
              <Route
                path="/home"
                element={
                  <AdminProtectedRoute>
                    <AdminHome />
                  </AdminProtectedRoute>
                }
              />
              <Route
                path="/dashboard"
                element={
                  <AdminProtectedRoute>
                    <AdminDashboard />
                  </AdminProtectedRoute>
                }
              />
              <Route
                path="/users"
                element={
                  <AdminProtectedRoute>
                    <UserManagement />
                  </AdminProtectedRoute>
                }
              />
              <Route
                path="/login-audit"
                element={
                  <AdminProtectedRoute>
                    <LoginAudit />
                  </AdminProtectedRoute>
                }
              />
              <Route
                path="/media-library"
                element={
                  <AdminProtectedRoute>
                    <MediaLibrary />
                  </AdminProtectedRoute>
                }
              />
              <Route path="/" element={<Navigate to="/home" replace />} />
              <Route path="*" element={<Navigate to="/home" replace />} />
            </Routes>
          </AuthProvider>
        </UIProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
