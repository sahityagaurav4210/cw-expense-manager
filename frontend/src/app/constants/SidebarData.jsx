import HomeIcon from '@mui/icons-material/Home';
import DashboardIcon from '@mui/icons-material/Dashboard';
import AssessmentIcon from '@mui/icons-material/Assessment';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import SettingsIcon from '@mui/icons-material/Settings';
import HandshakeIcon from '@mui/icons-material/Handshake';

/**
 * Sidebar navigation items.
 * Supports flat items ({ label, path, icon }) and optional expandable groups
 * ({ label, icon, children: [{ label, path, icon }, ...] }).
 */
export const navItems = [
  { label: 'Home', path: '/home', icon: <HomeIcon /> },
  {
    label: 'Dashboards and Reports',
    children: [
      { label: 'User Dashboard', path: '/dashboard', icon: <DashboardIcon /> },
      { label: 'Reports', path: '/reports', icon: <AssessmentIcon /> },
    ],
    icon: <DashboardIcon />,
  },
  {
    label: 'Expense Management',
    children: [
      {
        label: 'Budget Allocation',
        path: '/budget',
        icon: <AccountBalanceWalletIcon />,
      },
      {
        label: 'Expense Management',
        path: '/expenses',
        icon: <ReceiptLongIcon />,
      },
    ],
    icon: <ReceiptLongIcon />,
  },
  {
    label: 'Debts & Receivables',
    path: '/debts',
    icon: <HandshakeIcon />,
  },
  {
    label: 'Settings',
    path: '/settings',
    icon: <SettingsIcon />,
  },
];
