import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Paper,
  CircularProgress,
  Avatar,
  IconButton,
  Switch,
  FormControlLabel,
  Chip,
  Tooltip,
  useMediaQuery,
  useTheme,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
} from '@mui/material';
import PersonIcon from '@mui/icons-material/Person';
import PhotoCamera from '@mui/icons-material/PhotoCamera';
import EditIcon from '@mui/icons-material/Edit';
import CloseIcon from '@mui/icons-material/Close';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import CreditCardIcon from '@mui/icons-material/CreditCard';
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { getUserPaymentAccountsApi, deleteUserPaymentAccountApi } from '../../services/user.service';
import { useUI } from '../../context/UIContext';
import CaptchaComponent from '../../components/core/CaptchaComponent';
import ConfirmationDialog from '../../components/core/ConfirmationDialog';
import AddPaymentAccountDialog from '../../components/dialog/AddPaymentAccountDialog';
import { useAddPaymentAccountDialog } from '../../hooks/dialogs/useAddPaymentAccountDialog';
import EditPaymentAccountDialog from '../../components/dialog/EditPaymentAccountDialog';
import { useEditPaymentAccountDialog } from '../../hooks/dialogs/useEditPaymentAccountDialog';
import ActiveSessionsAccordion from '../../components/auth/ActiveSessionsAccordion';
import PersonalDetailsAccordion from '../../components/profile/PersonalDetailsAccordion';
import CorporateDetailsAccordion from '../../components/profile/CorporateDetailsAccordion';
import { useUserProfile, getBffRootUrl, resolvePhotoUrl } from '../../hooks/useUserProfile';
import useAppCss from '../../hooks/css/useAppCss';
import PagePaper from '../../components/core/PagePaper';
import { EditOff } from '@mui/icons-material';

export { getBffRootUrl, resolvePhotoUrl };

const UserProfile = () => {
  const theme = useTheme();
  const { showAlert } = useUI();
  const { GlobalPaperCss } = useAppCss();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const {
    loading,
    submitting,
    isEdit,
    formData,
    email,
    photoPreview,
    setCaptchaId,
    confirmDialog,
    setConfirmDialog,
    fileInputRef,
    profilePanels,
    handleProfilePanelToggle,
    handleEnableEdit,
    handleCancelEdit,
    handleChange,
    handlePhotoChange,
    requestUpdate,
    executeUpdate,
  } = useUserProfile();

  // Bank Accounts & Cards state (persisted on backend only)
  const [bankAccounts, setBankAccounts] = useState([]);
  const [cards, setCards] = useState([]);
  const [debitCards, setDebitCards] = useState([]);
  const [accountsLoading, setAccountsLoading] = useState(false);
  const [expandedPanels, setExpandedPanels] = useState({
    bankAccounts: false,
    cards: false,
    debitCards: false,
  });
  const [deleteConfirmDialog, setDeleteConfirmDialog] = useState({
    open: false,
    item: null,
    loading: false,
  });

  const addAccountDialog = useAddPaymentAccountDialog({
    onSuccess: (createdItem) => {
      if (createdItem.type === 'bank_account') {
        setBankAccounts((prev) => [createdItem, ...prev]);
        setExpandedPanels((prev) => ({ ...prev, bankAccounts: true }));
      } else if (createdItem.type === 'debit_card') {
        setDebitCards((prev) => [createdItem, ...prev]);
        setExpandedPanels((prev) => ({ ...prev, debitCards: true }));
      } else {
        setCards((prev) => [createdItem, ...prev]);
        setExpandedPanels((prev) => ({ ...prev, cards: true }));
      }
    },
  });

  const editAccountDialog = useEditPaymentAccountDialog({
    onSuccess: () => {
      fetchUserPaymentAccounts();
    },
  });

  const fetchUserPaymentAccounts = async () => {
    setAccountsLoading(true);
    try {
      const res = await getUserPaymentAccountsApi();
      if (res.status === 'success' && Array.isArray(res.data)) {
        setBankAccounts(res.data.filter((item) => item.type === 'bank_account'));
        setCards(res.data.filter((item) => item.type === 'credit_prepaid_card'));
        setDebitCards(res.data.filter((item) => item.type === 'debit_card'));
      }
    } catch (error) {
      showAlert(error.response?.data?.message || 'Failed to load bank accounts and cards', 'error');
    } finally {
      setAccountsLoading(false);
    }
  };

  const handleAccordionToggle = (panel) => (_event, isExpanded) => {
    setExpandedPanels((prev) => ({ ...prev, [panel]: isExpanded }));
  };

  const requestDeleteAccountItem = (item) => {
    setDeleteConfirmDialog({
      open: true,
      item,
      loading: false,
    });
  };

  const executeDeleteAccountItem = async () => {
    const target = deleteConfirmDialog.item;
    if (!target) return;

    setDeleteConfirmDialog((prev) => ({ ...prev, loading: true }));
    try {
      const res = await deleteUserPaymentAccountApi(target.id);
      if (res.status === 'success') {
        if (target.type === 'bank_account') {
          setBankAccounts((prev) => prev.filter((item) => item.id !== target.id));
        } else if (target.type === 'debit_card') {
          setDebitCards((prev) => prev.filter((item) => item.id !== target.id));
        } else {
          setCards((prev) => prev.filter((item) => item.id !== target.id));
        }
        showAlert(res.message || 'Removed successfully', 'info');
      }
      setDeleteConfirmDialog({ open: false, item: null, loading: false });
    } catch (error) {
      showAlert(error.response?.data?.message || 'Failed to remove item', 'error');
      setDeleteConfirmDialog((prev) => ({ ...prev, loading: false }));
    }
  };

  useEffect(() => {
    fetchUserPaymentAccounts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="50vh">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <PagePaper component="div" variant="elevation" elevation={3} sx={{ ...GlobalPaperCss, p: 1 }}>
      <Paper elevation={2} sx={GlobalPaperCss}>
        <Box display="flex" alignItems="center" gap={1.5} flexWrap="wrap" mb={2}>
          <PersonIcon color="primary" sx={{ fontSize: 32 }} />
          <Typography variant="h5" fontWeight={700} color="primary.main">
            My Profile
          </Typography>
        </Box>

        <Chip
          label={isEdit ? 'Edit Mode Active' : 'Read-Only'}
          color={isEdit ? 'primary' : 'default'}
          size="small"
          variant={isEdit ? 'filled' : 'outlined'}
          sx={{ fontWeight: 600, ml: 1, borderRadius: 1 }}
          icon={isEdit ? <EditIcon fontSize="small" /> : <EditOff fontSize="small" />}
        />

        <Box display="flex" alignItems="center" justifyContent="flex-end" mb={4}>
          <FormControlLabel
            control={
              <Switch
                checked={isEdit}
                onChange={(e) => {
                  if (!e.target.checked) {
                    handleCancelEdit();
                  } else {
                    handleEnableEdit();
                  }
                }}
                color="primary"
              />
            }
            label={
              <Typography variant="body1" fontWeight={600} color="text.secondary">
                Toggle Edit Mode
              </Typography>
            }
            sx={{ m: 0 }}
          />
        </Box>

        <Box component="form" onSubmit={requestUpdate} display="flex" flexDirection="column" gap={3}>
          <Box display="flex" justifyContent="center" mb={1}>
            <Box position="relative">
              <Avatar
                src={photoPreview || undefined}
                imgProps={{ crossOrigin: 'anonymous' }}
                sx={{
                  width: 100,
                  height: 100,
                  bgcolor: 'secondary.main',
                  fontSize: 48,
                }}
              >
                {!photoPreview && <PersonIcon fontSize="inherit" />}
              </Avatar>
              {isEdit && (
                <Tooltip title="Upload new profile photo">
                  <IconButton
                    color="primary"
                    sx={{
                      position: 'absolute',
                      bottom: -8,
                      right: -8,
                      bgcolor: 'background.paper',
                      boxShadow: 1,
                      '&:hover': { bgcolor: 'background.default' },
                    }}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <PhotoCamera fontSize="small" />
                  </IconButton>
                </Tooltip>
              )}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                hidden
                ref={fileInputRef}
                onChange={handlePhotoChange}
              />
            </Box>
          </Box>

          <Box display="flex" flexDirection="column" gap={2}>
            <PersonalDetailsAccordion
              expanded={profilePanels.personal}
              onToggle={handleProfilePanelToggle('personal')}
              isEdit={isEdit}
              email={email}
              formData={formData}
              onChange={handleChange}
            />

            <CorporateDetailsAccordion
              expanded={profilePanels.corporate}
              onToggle={handleProfilePanelToggle('corporate')}
              isEdit={isEdit}
              formData={formData}
              onChange={handleChange}
            />
          </Box>

          {isEdit && (
            <CaptchaComponent
              value={formData.captchaText}
              onChange={handleChange}
              onCaptchaIdChange={setCaptchaId}
              name="captchaText"
            />
          )}

          {isEdit && (
            <Box mt={1} display="flex" justifyContent={isMobile ? 'center' : 'flex-end'} gap={2} flexWrap="wrap">
              <Button
                type="button"
                variant="outlined"
                color="error"
                size="small"
                disabled={submitting}
                onClick={handleCancelEdit}
                sx={{ fontWeight: 600, textTransform: 'none' }}
                startIcon={<CloseIcon />}
              >
                Cancel
              </Button>

              <Button
                type="submit"
                variant="contained"
                size="small"
                disabled={submitting}
                sx={{ fontWeight: 700, textTransform: 'none' }}
                startIcon={submitting ? <CircularProgress size={20} color="inherit" /> : <EditIcon />}
              >
                {submitting ? 'Updating...' : 'Update Profile'}
              </Button>
            </Box>
          )}
        </Box>
      </Paper>

      <Paper elevation={2} sx={{ ...GlobalPaperCss, mt: 3 }}>
        <Box display="flex" alignItems="center" gap={1.5} mb={2}>
          <AccountBalanceIcon color="primary" sx={{ fontSize: 28 }} />
          <Typography variant="h6" fontWeight={700} color="primary.main">
            Bank Accounts &amp; Cards
          </Typography>
        </Box>

        <Box display="flex" justifyContent="flex-end" mb={3}>
          <Button
            variant="contained"
            size="small"
            startIcon={<AddIcon />}
            onClick={addAccountDialog.handleOpen}
            sx={{ textTransform: 'none', fontWeight: 700 }}
          >
            Add Account / Card
          </Button>
        </Box>

        <Box display="flex" flexDirection="column" gap={2}>
          {[
            {
              panelKey: 'bankAccounts',
              type: 'bank_account',
              title: 'Bank Accounts',
              emptyText: 'No bank accounts added yet.',
              items: bankAccounts,
              Icon: AccountBalanceIcon,
            },
            {
              panelKey: 'cards',
              type: 'credit_prepaid_card',
              title: 'Credit / Prepaid Cards',
              emptyText: 'No credit or prepaid cards added yet.',
              items: cards,
              Icon: CreditCardIcon,
            },
            {
              panelKey: 'debitCards',
              type: 'debit_card',
              title: 'Debit Cards',
              emptyText: 'No debit cards added yet.',
              items: debitCards,
              Icon: CreditCardIcon,
            },
          ].map(({ panelKey, title, emptyText, items, Icon }) => (
            <Accordion
              key={panelKey}
              expanded={expandedPanels[panelKey]}
              onChange={handleAccordionToggle(panelKey)}
              variant="outlined"
              sx={{ borderRadius: '10px !important', '&:before': { display: 'none' } }}
            >
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Box display="flex" alignItems="center" gap={1.5} width="100%">
                  <Icon color="primary" fontSize="small" />
                  <Typography fontWeight={600}>{title}</Typography>
                  <Chip
                    label={items.length}
                    size="small"
                    color={items.length > 0 ? 'primary' : 'default'}
                    variant="outlined"
                    sx={{ ml: 'auto', mr: 1, fontWeight: 600 }}
                  />
                </Box>
              </AccordionSummary>

              <AccordionDetails sx={{ pt: 0 }}>
                {accountsLoading ? (
                  <Box display="flex" justifyContent="center" py={2}>
                    <CircularProgress size={22} />
                  </Box>
                ) : items.length === 0 ? (
                  <Typography variant="body2" color="text.secondary" sx={{ py: 1 }}>
                    {emptyText}
                  </Typography>
                ) : (
                  <List disablePadding>
                    {items.map((item, idx) => (
                      <React.Fragment key={item.id}>
                        {idx > 0 && <Divider />}
                        <ListItem
                          disableGutters
                          secondaryAction={
                            <Box display="flex" alignItems="center" gap={0.5}>
                              <Tooltip title="Edit">
                                <IconButton
                                  size="small"
                                  color="primary"
                                  onClick={() => editAccountDialog.handleOpen(item)}
                                >
                                  <EditIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Remove">
                                <IconButton
                                  edge="end"
                                  size="small"
                                  color="error"
                                  onClick={() => requestDeleteAccountItem(item)}
                                >
                                  <DeleteOutlineIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            </Box>
                          }
                        >
                          <ListItemIcon sx={{ minWidth: 36 }}>
                            <Icon color="action" fontSize="small" />
                          </ListItemIcon>
                          <ListItemText
                            primary={
                              <Typography variant="body1" fontWeight={600}>
                                {item.bank_name}
                              </Typography>
                            }
                            secondary={item.account_number}
                          />
                        </ListItem>
                      </React.Fragment>
                    ))}
                  </List>
                )}
              </AccordionDetails>
            </Accordion>
          ))}
        </Box>
      </Paper>

      <ActiveSessionsAccordion />

      {addAccountDialog.open && (
        <AddPaymentAccountDialog
          open={addAccountDialog.open}
          formData={addAccountDialog.formData}
          errors={addAccountDialog.errors}
          submitting={addAccountDialog.submitting}
          onClose={addAccountDialog.handleClose}
          onChange={addAccountDialog.handleChange}
          onCaptchaIdChange={addAccountDialog.setCaptchaId}
          onSubmit={addAccountDialog.handleSubmit}
        />
      )}

      {editAccountDialog.open && (
        <EditPaymentAccountDialog
          open={editAccountDialog.open}
          formData={editAccountDialog.formData}
          errors={editAccountDialog.errors}
          submitting={editAccountDialog.submitting}
          onClose={editAccountDialog.handleClose}
          onChange={editAccountDialog.handleChange}
          onSubmit={editAccountDialog.handleSubmit}
        />
      )}

      {deleteConfirmDialog.open && (
        <ConfirmationDialog
          open={deleteConfirmDialog.open}
          heading={
            deleteConfirmDialog.item?.type === 'bank_account'
              ? 'Remove Bank Account'
              : deleteConfirmDialog.item?.type === 'debit_card'
                ? 'Remove Debit Card'
                : 'Remove Credit / Prepaid Card'
          }
          text={
            deleteConfirmDialog.item
              ? `Are you sure you want to remove "${deleteConfirmDialog.item.bank_name}" (${deleteConfirmDialog.item.account_number})?`
              : ''
          }
          isLoading={deleteConfirmDialog.loading}
          onSuccess={executeDeleteAccountItem}
          onCancel={() => {
            if (!deleteConfirmDialog.loading) {
              setDeleteConfirmDialog({ open: false, item: null, loading: false });
            }
          }}
          okBtnTxt="Yes, Remove"
        />
      )}

      {confirmDialog && (
        <ConfirmationDialog
          open={confirmDialog}
          heading="Confirm Profile Update"
          text="Are you sure you want to update your profile details?"
          isLoading={submitting}
          onSuccess={executeUpdate}
          onCancel={() => setConfirmDialog(false)}
          okBtnTxt="Yes, Update"
        />
      )}
    </PagePaper>
  );
};

export default UserProfile;
