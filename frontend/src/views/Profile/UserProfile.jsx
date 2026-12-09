import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Typography,
  TextField,
  Button,
  MenuItem,
  Paper,
  CircularProgress,
  Avatar,
  IconButton,
  InputAdornment,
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
import CurrencyRupeeIcon from '@mui/icons-material/CurrencyRupee';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import CreditCardIcon from '@mui/icons-material/CreditCard';
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import {
  getProfileApi,
  updateProfileApi,
  getUserPaymentAccountsApi,
  deleteUserPaymentAccountApi,
} from '../../services/user.service';
import { useDispatch, useSelector } from 'react-redux';
import { setAuth } from '../../store/authSlice';
import { useUI } from '../../context/UIContext';
import CaptchaComponent from '../../components/core/CaptchaComponent';
import ConfirmationDialog from '../../components/core/ConfirmationDialog';
import AddPaymentAccountDialog from '../../components/dialog/AddPaymentAccountDialog';
import { useAddPaymentAccountDialog } from '../../hooks/dialogs/useAddPaymentAccountDialog';
import useAppCss from '../../hooks/css/useAppCss';

export const getBffRootUrl = () => {
  const bffApiUrl = import.meta.env.VITE_BFF_URL || 'http://localhost:4000/api/v1';
  try {
    const parsed = new URL(bffApiUrl, window.location.origin);
    return parsed.origin;
  } catch {
    return bffApiUrl.replace(/\/api\/v1\/?$/, '');
  }
};

export const resolvePhotoUrl = (url) => {
  if (!url) return null;
  const bffRoot = getBffRootUrl();

  // If backend stored or returned a URL containing localhost:5000, rewrite to BFF root
  if (typeof url === 'string' && url.includes('localhost:5000')) {
    return url.replace(/https?:\/\/localhost:5000/, bffRoot);
  }

  // Blob URLs (client file previews) or data URLs
  if (url.startsWith('blob:') || url.startsWith('data:')) {
    return url;
  }

  // External absolute URLs that don't point to backend
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }

  // Relative paths like "/uploads/..." or "uploads/..."
  const clean = url.startsWith('/') ? url : `/${url}`;
  return `${bffRoot}${clean}`;
};

const UserProfile = () => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { showAlert } = useUI();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const fileInputRef = useRef(null);
  const { GlobalPaperCss } = useAppCss();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone_no: user?.phone_no || '',
    employment_type: user?.employment_type || 'Salaried',
    annual_income: user?.annual_income !== undefined && user?.annual_income !== null ? user.annual_income : '',
    captchaText: '',
  });
  const [captchaId, setCaptchaId] = useState('');
  const [email, setEmail] = useState(user?.email || '');
  const [profilePhoto, setProfilePhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(resolvePhotoUrl(user?.profile_photo || user?.profile_photo_url));

  const [confirmDialog, setConfirmDialog] = useState(false);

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
    fetchProfile();
    fetchUserPaymentAccounts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (user && !profilePhoto && !isEdit) {
      const photo = user.profile_photo || user.profile_photo_url;
      if (photo) {
        setPhotoPreview(resolvePhotoUrl(photo));
      }
      setFormData((prev) => ({
        ...prev,
        name: user.name || prev.name,
        phone_no: user.phone_no || prev.phone_no,
        employment_type: user.employment_type || prev.employment_type,
        annual_income:
          user.annual_income !== undefined && user.annual_income !== null ? user.annual_income : prev.annual_income,
      }));
      if (user.email) setEmail(user.email);
    }
  }, [user, profilePhoto, isEdit]);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const res = await getProfileApi();

      if (res.status === 'success' && res.data) {
        setFormData({
          name: res.data.name || '',
          phone_no: res.data.phone_no || '',
          employment_type: res.data.employment_type || 'Salaried',
          annual_income:
            res.data.annual_income !== null && res.data.annual_income !== undefined ? res.data.annual_income : '',
          captchaText: '',
        });
        setEmail(res.data.email || '');
        const photo = res.data.profile_photo || res.data.profile_photo_url;
        if (photo) {
          setPhotoPreview(resolvePhotoUrl(photo));
        }
        dispatch(setAuth({ user: res.data })); // Sync Redux state with latest profile
      }
    } catch (error) {
      showAlert(error.response?.data?.message || 'Failed to fetch profile', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelEdit = () => {
    setFormData({
      name: user?.name || '',
      phone_no: user?.phone_no || '',
      employment_type: user?.employment_type || 'Salaried',
      annual_income: user?.annual_income !== undefined && user?.annual_income !== null ? user.annual_income : '',
      captchaText: '',
    });
    setCaptchaId('');
    setProfilePhoto(null);
    setPhotoPreview(resolvePhotoUrl(user?.profile_photo || user?.profile_photo_url));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setIsEdit(false);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        showAlert('File size exceeds 2MB limit', 'error');
        return;
      }
      setProfilePhoto(file);
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  const requestUpdate = (e) => {
    e.preventDefault();
    if (!formData.captchaText) {
      showAlert('Please enter the CAPTCHA code', 'warning');
      return;
    }
    setConfirmDialog(true);
  };

  const executeUpdate = async () => {
    setConfirmDialog(false);
    setSubmitting(true);
    try {
      const data = new FormData();
      data.append('name', formData.name);
      data.append('phone_no', formData.phone_no);
      data.append('employment_type', formData.employment_type);
      data.append('annual_income', formData.annual_income);
      data.append('captchaText', formData.captchaText);
      if (captchaId) data.append('captchaId', captchaId);
      if (profilePhoto) data.append('profile_photo', profilePhoto);

      const res = await updateProfileApi(data);
      if (res.status === 'success') {
        showAlert('Profile updated successfully', 'success');
        dispatch(setAuth({ user: res.data }));
        const photo = res.data?.profile_photo || res.data?.profile_photo_url;
        if (photo) {
          setPhotoPreview(resolvePhotoUrl(photo));
        }
        setProfilePhoto(null);
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
        setFormData((prev) => ({ ...prev, captchaText: '' }));
        setCaptchaId('');
        setIsEdit(false);
      }
    } catch (error) {
      showAlert(error.response?.data?.message || 'Failed to update profile', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="50vh">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box component="div">
      <Paper elevation={2} sx={GlobalPaperCss}>
        <Box display="flex" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={2} mb={4}>
          <Box display="flex" alignItems="center" gap={1.5}>
            <PersonIcon color="primary" sx={{ fontSize: 32 }} />
            <Typography variant="h5" fontWeight={700} color="primary.main">
              My Profile
            </Typography>
            <Chip
              label={isEdit ? 'Edit Mode Active' : 'Read-Only'}
              color={isEdit ? 'primary' : 'default'}
              size="small"
              variant={isEdit ? 'filled' : 'outlined'}
              sx={{ fontWeight: 600, ml: 1 }}
            />
          </Box>

          <Box display="flex" alignItems="center" gap={1.5} flexWrap="wrap" justifyContent="flex-end">
            <FormControlLabel
              control={
                <Switch
                  checked={isEdit}
                  onChange={(e) => {
                    if (!e.target.checked) {
                      handleCancelEdit();
                    } else {
                      setIsEdit(true);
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
        </Box>
        <Box component="form" onSubmit={requestUpdate} display="flex" flexDirection="column" gap={3}>
          <Box display="flex" justifyContent="center" mb={2}>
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

          <TextField label="Email Address" value={email} disabled fullWidth helperText="Email address cannot be changed." />
          <TextField
            label="Full Name *"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            fullWidth
            disabled={!isEdit}
            inputProps={{ maxLength: 32 }}
          />
          <TextField
            label="Phone Number"
            name="phone_no"
            value={formData.phone_no}
            onChange={handleChange}
            fullWidth
            disabled={!isEdit}
            inputProps={{ maxLength: 10 }}
            helperText="10-digit Indian mobile number"
          />
          <TextField
            select
            label="Employment Type *"
            name="employment_type"
            value={formData.employment_type}
            onChange={handleChange}
            required
            fullWidth
            disabled={!isEdit}
          >
            <MenuItem value="Salaried">Salaried</MenuItem>
            <MenuItem value="Self-Employed">Self-Employed</MenuItem>
          </TextField>

          <TextField
            label="Annual Income (INR)"
            name="annual_income"
            type="number"
            value={formData.annual_income}
            onChange={handleChange}
            fullWidth
            disabled={!isEdit}
            inputProps={{ min: 0, step: 'any' }}
            helperText={
              formData.annual_income
                ? `₹${Number(formData.annual_income).toLocaleString('en-IN')} per annum`
                : 'Optional (in Indian Rupees ₹)'
            }
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <CurrencyRupeeIcon fontSize="small" />
                </InputAdornment>
              ),
            }}
          />

          {isEdit && (
            <CaptchaComponent
              value={formData.captchaText}
              onChange={handleChange}
              onCaptchaIdChange={setCaptchaId}
              name="captchaText"
            />
          )}

          {isEdit ? (
            <>
              <Box mt={2} display="flex" justifyContent={isMobile ? 'center' : 'flex-end'} gap={2} flexWrap="wrap">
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
            </>
          ) : (
            <></>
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

      <ConfirmationDialog
        open={confirmDialog}
        heading="Confirm Profile Update"
        text="Are you sure you want to update your profile details?"
        isLoading={submitting}
        onSuccess={executeUpdate}
        onCancel={() => setConfirmDialog(false)}
        okBtnTxt="Yes, Update"
      />
    </Box>
  );
};

export default UserProfile;
