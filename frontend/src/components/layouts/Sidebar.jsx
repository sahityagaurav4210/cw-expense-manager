import React, { useState, useEffect } from 'react';
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Box,
  Typography,
  Divider,
  Avatar,
  IconButton,
  useTheme,
  Tooltip,
  Collapse,
} from '@mui/material';
import LogoutIcon from '@mui/icons-material/Logout';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ExpandLess from '@mui/icons-material/ExpandLess';
import ExpandMore from '@mui/icons-material/ExpandMore';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { resolvePhotoUrl } from '../../views/Profile/UserProfile';
import { navItems } from '../../app/constants/SidebarData';

const DRAWER_WIDTH_EXPANDED = 240;
const DRAWER_WIDTH_COLLAPSED = 76;

const Sidebar = ({ open, onClose, onLogout, isExpanded: controlledExpanded, expandable = false, onExpandChange }) => {
  const theme = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useSelector((state) => state.auth);
  const [internalExpanded, setInternalExpanded] = useState(true);
  const [openGroups, setOpenGroups] = useState({});

  const isExpanded = controlledExpanded !== undefined ? controlledExpanded : internalExpanded;

  useEffect(() => {
    if (onExpandChange) {
      onExpandChange(isExpanded);
    }
  }, [isExpanded, onExpandChange]);

  const currentWidth = expandable && !isExpanded ? DRAWER_WIDTH_COLLAPSED : DRAWER_WIDTH_EXPANDED;

  const toggleGroup = (groupKey) => {
    setOpenGroups((prev) => ({
      ...prev,
      [groupKey]: !prev[groupKey],
    }));
  };

  const renderDrawerContent = (expanded, isMobileDrawer = false) => (
    <Box display="flex" flexDirection="column" height="100%">
      <Box
        p={expanded ? 2 : 1}
        display="flex"
        alignItems="center"
        justifyContent="center"
        bgcolor="primary.main"
        color="#fff"
        sx={{ transition: 'padding 0.3s', position: 'relative', minHeight: 68 }}
      >
        {(() => {
          const photoUrl = resolvePhotoUrl(user?.profile_photo || user?.profile_photo_url);
          return expanded ? (
            <Box display="flex" alignItems="center" gap={1.5} width="100%" pr={isMobileDrawer && onClose ? 4 : 0}>
              <Avatar
                src={photoUrl || undefined}
                imgProps={{ crossOrigin: 'anonymous' }}
                sx={{ bgcolor: 'secondary.main', width: 36, height: 36 }}
              >
                {!photoUrl && <AccountCircleIcon />}
              </Avatar>

              <Box overflow="hidden" flexGrow={1}>
                <Typography variant="subtitle2" fontWeight={700} noWrap>
                  {user?.name || 'CW User'}
                </Typography>
                <Typography variant="caption" sx={{ opacity: 0.8 }} noWrap display="block">
                  {user?.employment_type || 'Salaried'}
                </Typography>
              </Box>
            </Box>
          ) : (
            <Avatar
              src={photoUrl || undefined}
              imgProps={{ crossOrigin: 'anonymous' }}
              sx={{ bgcolor: 'secondary.main', width: 36, height: 36 }}
            >
              {!photoUrl && <AccountCircleIcon />}
            </Avatar>
          );
        })()}

        {onClose && isMobileDrawer && (
          <IconButton
            onClick={onClose}
            sx={{ color: '#fff', position: 'absolute', right: 8 }}
            size="small"
            aria-label="Close navigation menu"
          >
            <ChevronLeftIcon />
          </IconButton>
        )}
      </Box>

      <Divider />

      <List sx={{ flexGrow: 1, py: 1 }}>
        {navItems.map((item) => {
          const hasChildren = Array.isArray(item.children) && item.children.length > 0;
          const groupKey = item.id || item.label;
          const isChildSelected = hasChildren && item.children.some((child) => location.pathname === child.path);
          const isGroupOpen = openGroups[groupKey] ?? isChildSelected;

          const renderNavItem = (navItem, isChild = false) => {
            const isSelected = location.pathname === navItem.path;
            const buttonContent = (
              <ListItemButton
                selected={isSelected}
                onClick={() => {
                  navigate(navItem.path);
                  if (onClose) onClose();
                }}
                sx={{
                  mx: expanded ? 1 : 0.5,
                  px: expanded ? (isChild ? 3 : 2) : 0,
                  justifyContent: expanded ? 'flex-start' : 'center',
                  borderRadius: 2,
                  '&.Mui-selected': {
                    bgcolor: 'primary.main',
                    color: '#fff',
                    '& .MuiListItemIcon-root': { color: '#fff' },
                    '&:hover': { bgcolor: 'primary.hover' },
                  },
                  transition: 'margin 0.3s, padding 0.3s',
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: expanded ? 40 : 'auto',
                    color: isSelected ? '#fff' : 'primary.main',
                    justifyContent: 'center',
                  }}
                >
                  {navItem.icon}
                </ListItemIcon>

                {expanded && (
                  <ListItemText
                    primary={navItem.label}
                    primaryTypographyProps={{
                      fontSize: isChild ? '0.8125rem' : '0.875rem',
                      fontWeight: isSelected ? 600 : 500,
                    }}
                  />
                )}
              </ListItemButton>
            );

            return (
              <ListItem key={navItem.path} disablePadding sx={{ display: 'block', mb: 0.5 }}>
                {!expanded ? (
                  <Tooltip title={navItem.label} placement="right" arrow>
                    {buttonContent}
                  </Tooltip>
                ) : (
                  buttonContent
                )}
              </ListItem>
            );
          };

          if (!hasChildren) {
            return renderNavItem(item);
          }

          const groupButton = (
            <ListItemButton
              selected={isChildSelected}
              onClick={() => toggleGroup(groupKey)}
              sx={{
                mx: expanded ? 1 : 0.5,
                px: expanded ? 2 : 0,
                justifyContent: expanded ? 'flex-start' : 'center',
                borderRadius: 2,
                '&.Mui-selected': {
                  bgcolor: 'primary.main',
                  color: '#fff',
                  '& .MuiListItemIcon-root': { color: '#fff' },
                  '&:hover': { bgcolor: 'primary.hover' },
                },
                transition: 'margin 0.3s, padding 0.3s',
              }}
            >
              <ListItemIcon
                sx={{
                  minWidth: expanded ? 40 : 'auto',
                  color: isChildSelected ? '#fff' : 'primary.main',
                  justifyContent: 'center',
                }}
              >
                {item.icon}
              </ListItemIcon>

              {expanded && (
                <>
                  <ListItemText
                    primary={item.label}
                    primaryTypographyProps={{
                      fontSize: '0.875rem',
                      fontWeight: isChildSelected ? 600 : 500,
                    }}
                  />
                  {isGroupOpen ? <ExpandLess fontSize="small" /> : <ExpandMore fontSize="small" />}
                </>
              )}
            </ListItemButton>
          );

          return (
            <React.Fragment key={groupKey}>
              <ListItem disablePadding sx={{ display: 'block', mb: 0.5 }}>
                {!expanded ? (
                  <Tooltip title={item.label} placement="right" arrow>
                    {groupButton}
                  </Tooltip>
                ) : (
                  groupButton
                )}
              </ListItem>
              <Collapse in={expanded && isGroupOpen} timeout="auto" unmountOnExit>
                <List component="div" disablePadding>
                  {item.children.map((child) => renderNavItem(child, true))}
                </List>
              </Collapse>
            </React.Fragment>
          );
        })}
      </List>

      <Divider />

      <Box p={expanded ? 2 : 1} textAlign="center">
        {expanded ? (
          <ListItemButton
            onClick={onLogout}
            sx={{
              borderRadius: 2,
              color: 'error.main',
              '&:hover': { bgcolor: 'error.light', color: 'error.contrastText' },
            }}
          >
            <ListItemIcon sx={{ minWidth: 40, color: 'inherit' }}>
              <LogoutIcon />
            </ListItemIcon>
            <ListItemText primary="Logout" primaryTypographyProps={{ fontSize: '0.875rem', fontWeight: 600 }} />
          </ListItemButton>
        ) : (
          <Tooltip title="Logout" placement="right" arrow>
            <IconButton onClick={onLogout} color="error" size="small">
              <LogoutIcon />
            </IconButton>
          </Tooltip>
        )}
      </Box>
    </Box>
  );

  return (
    <>
      {/* Mobile Drawer */}
      <Drawer
        variant="temporary"
        open={open}
        onClose={onClose}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', md: 'none' },
          zIndex: (t) => t.zIndex.drawer + 2,
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width: DRAWER_WIDTH_EXPANDED,
          },
        }}
      >
        {renderDrawerContent(true, true)}
      </Drawer>

      {/* Desktop Persistent / Responsive Drawer */}
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', md: 'block' },
          width: currentWidth,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width: currentWidth,
            transition: theme.transitions.create('width', {
              easing: theme.transitions.easing.sharp,
              duration: theme.transitions.duration.enteringScreen,
            }),
            overflowX: 'hidden',
            borderRight: '1px solid rgba(0, 0, 0, 0.12)',
          },
        }}
        open
      >
        {renderDrawerContent(isExpanded, false)}
      </Drawer>
    </>
  );
};

export default React.memo(Sidebar);
