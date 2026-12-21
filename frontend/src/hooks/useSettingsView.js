import { useState, useEffect, useMemo, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import StorageIcon from '@mui/icons-material/Storage';
import DescriptionIcon from '@mui/icons-material/Description';
import PersonIcon from '@mui/icons-material/Person';
import ContactsIcon from '@mui/icons-material/Contacts';
import SecurityIcon from '@mui/icons-material/Security';
import TuneIcon from '@mui/icons-material/Tune';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { downloadBulkExpenseTemplateApi } from '../services/expense.service';
import { useUI } from '../context/UIContext';

export const AVAILABLE_TEMPLATES = [
  {
    id: 'bulk-expense-template',
    name: 'Bulk Expense Creation Template',
    fileName: 'BULK EXPENSE CREATION TEMPLATE.xlsx',
    format: 'XLSX',
    description: 'Official excel template for uploading bulk expense records.',
  },
];

export const useSettingsView = () => {
  const { showAlert } = useUI();
  const location = useLocation();
  const [activeView, setActiveView] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setActiveView(null);
    setSearchQuery('');
  }, [location.key]);

  const handleDownloadTemplate = useCallback(
    async (template) => {
      setDownloadingId(template.id);
      try {
        const res = await downloadBulkExpenseTemplateApi();
        const blob = new Blob([res.data], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = template.fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(() => window.URL.revokeObjectURL(url), 1000);
        showAlert(`Downloaded "${template.fileName}" successfully.`, 'success');
      } catch {
        showAlert('Failed to download template file.', 'error');
      } finally {
        setDownloadingId(null);
      }
    },
    [showAlert]
  );

  const settingsCards = useMemo(
    () => [
      {
        id: 'masters',
        title: 'Masters',
        description: 'Manage system master records including Categories and Payment Options.',
        icon: StorageIcon,
        badge: '2 Masters Available',
        keywords: ['masters', 'master', 'category', 'categories', 'payment', 'payment options', 'options'],
        onClick: () => setActiveView('masters'),
      },
      {
        id: 'templates',
        title: 'Templates',
        description: 'View available data templates and download the official Bulk Expense Creation Excel template.',
        icon: DescriptionIcon,
        badge: `${AVAILABLE_TEMPLATES.length} Template Available`,
        keywords: ['template', 'excel', 'bulk', 'upload', 'xlsx', 'download', 'expense'],
        onClick: () => setActiveView('templates'),
      },
      {
        id: 'profile',
        title: 'Profile',
        description: 'View and update your personal profile details, employment type, phone number, and profile photo.',
        icon: PersonIcon,
        badge: 'Manage Profile',
        keywords: ['profile', 'account', 'user', 'personal', 'avatar', 'photo', 'phone', 'email', 'employment'],
        onClick: () => setActiveView('profile'),
      },
      {
        id: 'contacts',
        title: 'Contacts',
        description:
          'Manage your personal and business contact directory for debts, lending records, and quick communications.',
        icon: ContactsIcon,
        badge: 'Manage Contacts',
        keywords: ['contacts', 'directory', 'people', 'phonebook', 'debt', 'lending', 'customer', 'vendor'],
        onClick: () => setActiveView('contacts'),
      },
      {
        id: '2fa',
        title: 'Two-Factor Authentication (2FA)',
        description:
          'Protect your account with Two-Factor Authentication. Choose between Email OTP verification or an Authenticator App.',
        icon: SecurityIcon,
        badge: 'Security & 2FA',
        keywords: [
          '2fa',
          'mfa',
          'two-factor',
          'two factor',
          'authenticator',
          'totp',
          'google authenticator',
          'microsoft authenticator',
          'authy',
          'security',
          'otp',
          'email otp',
          'verification',
          'login',
        ],
        onClick: () => setActiveView('2fa'),
      },
      {
        id: 'app-settings',
        title: 'App Settings',
        description: 'Customize display preferences, date formats, table density, and notification controls.',
        icon: TuneIcon,
        badge: 'Preferences',
        keywords: ['app', 'settings', 'preferences', 'currency', 'date format', 'notifications', 'display'],
        onClick: () => setActiveView('app-settings'),
      },
      {
        id: 'about',
        title: 'About the App',
        description: 'View application version, features overview, developer details, and legal information.',
        icon: InfoOutlinedIcon,
        badge: 'Version & Info',
        keywords: ['about', 'version', 'info', 'app', 'developer', 'copyright', 'legal'],
        onClick: () => setActiveView('about'),
      },
    ],
    []
  );

  const filteredCards = useMemo(() => {
    if (!searchQuery.trim()) return settingsCards;
    const query = searchQuery.toLowerCase().trim();
    return settingsCards.filter(
      (card) =>
        card.title.toLowerCase().includes(query) ||
        card.description.toLowerCase().includes(query) ||
        card.keywords.some((kw) => kw.toLowerCase().includes(query))
    );
  }, [settingsCards, searchQuery]);

  return {
    activeView,
    setActiveView,
    searchQuery,
    setSearchQuery,
    downloadingId,
    handleDownloadTemplate,
    filteredCards,
  };
};
