import { useState, useCallback, useEffect } from 'react';
import { useUI } from '../context/UIContext';
import { getAppSettingsApi, updateAppSettingsApi } from '../services/appSettings.service';

const STORAGE_KEY = 'cw_app_settings';

const DEFAULT_SETTINGS = {
  currencySymbol: '₹',
  dateFormat: 'YYYY-MM-DD',
  compactTables: false,
  tableDensity: 'comfortable',
  debtEmailAlerts: true,
  loginEmailAlerts: true,
};

export const getAppSettings = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    const merged = { ...DEFAULT_SETTINGS, ...parsed };
    if (!parsed.tableDensity && parsed.compactTables) {
      merged.tableDensity = 'compact';
    }
    return merged;
  } catch {
    return DEFAULT_SETTINGS;
  }
};

export const useAppSettings = () => {
  const { showAlert } = useUI();
  const [settings, setSettings] = useState(getAppSettings);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    getAppSettingsApi()
      .then((res) => {
        if (!active) return;
        const apiData = res?.data || {};
        const next = { ...DEFAULT_SETTINGS, ...apiData };
        if (!apiData.tableDensity && apiData.compactTables) {
          next.tableDensity = 'compact';
        }
        setSettings(next);
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {
          // ignore storage errors
        }
      })
      .catch(() => {
        // fallback to localStorage defaults silently
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleToggle = useCallback((key) => {
    setSettings((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleChange = useCallback((key) => (e) => {
    setSettings((prev) => ({ ...prev, [key]: e.target.value }));
  }, []);

  const handleSave = useCallback(async () => {
    setSaving(true);
    try {
      const res = await updateAppSettingsApi(settings);
      const saved = { ...DEFAULT_SETTINGS, ...(res?.data || settings) };
      setSettings(saved);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
      } catch {
        // ignore storage errors
      }
      showAlert(res?.message || 'App settings saved successfully.', 'success');
    } catch (err) {
      showAlert(err.response?.data?.message || 'Failed to save app settings.', 'error');
    } finally {
      setSaving(false);
    }
  }, [settings, showAlert]);

  const handleReset = useCallback(async () => {
    setSaving(true);
    try {
      const res = await updateAppSettingsApi(DEFAULT_SETTINGS);
      const saved = { ...DEFAULT_SETTINGS, ...(res?.data || DEFAULT_SETTINGS) };
      setSettings(saved);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
      } catch {
        // ignore storage errors
      }
      showAlert('App settings reset to defaults.', 'info');
    } catch (err) {
      showAlert(err.response?.data?.message || 'Failed to reset app settings.', 'error');
    } finally {
      setSaving(false);
    }
  }, [showAlert]);

  return {
    settings,
    loading,
    saving,
    handleToggle,
    handleChange,
    handleSave,
    handleReset,
  };
};
