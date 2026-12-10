import { useState, useEffect, useRef, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getProfileApi, updateProfileApi } from '../services/user.service';
import { setAuth } from '../store/authSlice';
import { useUI } from '../context/UIContext';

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

  if (typeof url === 'string' && url.includes('localhost:5000')) {
    return url.replace(/https?:\/\/localhost:5000/, bffRoot);
  }

  if (url.startsWith('blob:') || url.startsWith('data:')) {
    return url;
  }

  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }

  const clean = url.startsWith('/') ? url : `/${url}`;
  return `${bffRoot}${clean}`;
};

export const useUserProfile = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { showAlert } = useUI();
  const fileInputRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState(false);
  const [captchaId, setCaptchaId] = useState('');

  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone_no: user?.phone_no || '',
    city: user?.city || '',
    state: user?.state || '',
    country: user?.country || '',
    monthly_savings_goal:
      user?.monthly_savings_goal !== undefined && user?.monthly_savings_goal !== null
        ? user.monthly_savings_goal
        : '',
    employment_type: user?.employment_type || 'Salaried',
    annual_income:
      user?.annual_income !== undefined && user?.annual_income !== null ? user.annual_income : '',
    organization_name: user?.organization_name || '',
    designation: user?.designation || '',
    industry: user?.industry || '',
    organization_type: user?.organization_type || '',
    captchaText: '',
  });
  const [email, setEmail] = useState(user?.email || '');
  const [profilePhoto, setProfilePhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(
    resolvePhotoUrl(user?.profile_photo || user?.profile_photo_url),
  );

  const [profilePanels, setProfilePanels] = useState({
    personal: true,
    corporate: true,
  });

  const handleProfilePanelToggle = (panel) => (_event, isExpanded) => {
    setProfilePanels((prev) => ({ ...prev, [panel]: isExpanded }));
  };

  const fetchProfile = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getProfileApi();
      if (res.status === 'success' && res.data) {
        setFormData({
          name: res.data.name || '',
          phone_no: res.data.phone_no || '',
          city: res.data.city || '',
          state: res.data.state || '',
          country: res.data.country || '',
          monthly_savings_goal:
            res.data.monthly_savings_goal !== null && res.data.monthly_savings_goal !== undefined
              ? res.data.monthly_savings_goal
              : '',
          employment_type: res.data.employment_type || 'Salaried',
          annual_income:
            res.data.annual_income !== null && res.data.annual_income !== undefined
              ? res.data.annual_income
              : '',
          organization_name: res.data.organization_name || '',
          designation: res.data.designation || '',
          industry: res.data.industry || '',
          organization_type: res.data.organization_type || '',
          captchaText: '',
        });
        setEmail(res.data.email || '');
        const photo = res.data.profile_photo || res.data.profile_photo_url;
        if (photo) {
          setPhotoPreview(resolvePhotoUrl(photo));
        }
        dispatch(setAuth({ user: res.data }));
      }
    } catch (error) {
      showAlert(error.response?.data?.message || 'Failed to fetch profile', 'error');
    } finally {
      setLoading(false);
    }
  }, [dispatch, showAlert]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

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
        city: user.city ?? prev.city,
        state: user.state ?? prev.state,
        country: user.country ?? prev.country,
        monthly_savings_goal:
          user.monthly_savings_goal !== undefined && user.monthly_savings_goal !== null
            ? user.monthly_savings_goal
            : prev.monthly_savings_goal,
        employment_type: user.employment_type || prev.employment_type,
        annual_income:
          user.annual_income !== undefined && user.annual_income !== null
            ? user.annual_income
            : prev.annual_income,
        organization_name: user.organization_name ?? prev.organization_name,
        designation: user.designation ?? prev.designation,
        industry: user.industry ?? prev.industry,
        organization_type: user.organization_type ?? prev.organization_type,
      }));
      if (user.email) setEmail(user.email);
    }
  }, [user, profilePhoto, isEdit]);

  const handleEnableEdit = () => {
    setIsEdit(true);
    setProfilePanels({ personal: true, corporate: true });
  };

  const handleCancelEdit = () => {
    setFormData({
      name: user?.name || '',
      phone_no: user?.phone_no || '',
      city: user?.city || '',
      state: user?.state || '',
      country: user?.country || '',
      monthly_savings_goal:
        user?.monthly_savings_goal !== undefined && user?.monthly_savings_goal !== null
          ? user.monthly_savings_goal
          : '',
      employment_type: user?.employment_type || 'Salaried',
      annual_income:
        user?.annual_income !== undefined && user?.annual_income !== null ? user.annual_income : '',
      organization_name: user?.organization_name || '',
      designation: user?.designation || '',
      industry: user?.industry || '',
      organization_type: user?.organization_type || '',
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
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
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
      data.append('city', formData.city || '');
      data.append('state', formData.state || '');
      data.append('country', formData.country || '');
      data.append('monthly_savings_goal', formData.monthly_savings_goal ?? '');
      data.append('employment_type', formData.employment_type);
      data.append('annual_income', formData.annual_income ?? '');
      data.append('organization_name', formData.organization_name || '');
      data.append('designation', formData.designation || '');
      data.append('industry', formData.industry || '');
      data.append('organization_type', formData.organization_type || '');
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

  return {
    loading,
    submitting,
    isEdit,
    formData,
    email,
    photoPreview,
    captchaId,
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
  };
};
