import { useState, useEffect, useCallback } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { getActiveSessionsApi, revokeActiveSessionApi } from '../services/auth.service';
import { clearAuth } from '../store/authSlice';
import { useUI } from '../context/UIContext';

export const useActiveSessions = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { showAlert } = useUI();

  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState({
    open: false,
    session: null,
    loading: false,
  });

  const fetchSessions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getActiveSessionsApi();
      if (res.status === 'success') {
        setSessions(res.data || []);
      }
    } catch (error) {
      showAlert(error.response?.data?.message || 'Failed to load active sessions.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showAlert]);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  const handleAccordionToggle = (_event, isExpanded) => {
    setExpanded(isExpanded);
    if (isExpanded) {
      fetchSessions();
    }
  };

  const requestRevokeSession = (session) => {
    setConfirmDialog({
      open: true,
      session,
      loading: false,
    });
  };

  const cancelRevokeSession = () => {
    if (!confirmDialog.loading) {
      setConfirmDialog({ open: false, session: null, loading: false });
    }
  };

  const confirmRevokeSession = async () => {
    const target = confirmDialog.session;
    if (!target) return;

    setConfirmDialog((prev) => ({ ...prev, loading: true }));
    try {
      const res = await revokeActiveSessionApi(target.sessionId);
      setConfirmDialog({ open: false, session: null, loading: false });

      if (res.data?.isCurrentSession) {
        showAlert('Current session invalidated. Redirecting to login...', 'info');
        dispatch(clearAuth());
        navigate('/login', { replace: true });
        return;
      }

      setSessions((prev) => prev.filter((item) => item.sessionId !== target.sessionId));
      showAlert('Session logged out successfully.', 'success');
    } catch (error) {
      setConfirmDialog((prev) => ({ ...prev, loading: false }));
      showAlert(error.response?.data?.message || 'Failed to invalidate session.', 'error');
    }
  };

  return {
    sessions,
    loading,
    expanded,
    confirmDialog,
    fetchSessions,
    handleAccordionToggle,
    requestRevokeSession,
    cancelRevokeSession,
    confirmRevokeSession,
  };
};
