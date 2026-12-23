import { useState, useCallback } from 'react';
import {
  createUserPaymentAccountApi,
  getPaymentAccountPublicKeyApi,
} from '../../services/user.service';
import { encryptPaymentAccountNumber } from '../../utils/paymentCrypto';
import { useUI } from '../../context/UIContext';

const INITIAL_FORM_STATE = {
  bankName: '',
  accountNumber: '',
  type: 'bank_account',
  statementGenerationDate: '',
  captchaText: '',
};

const formatCardNumber = (value) =>
  String(value || '')
    .replace(/\D/g, '')
    .slice(0, 19)
    .replace(/(\d{4})(?=\d)/g, '$1 ');

const isValidLuhn = (cardNumber) => {
  const digits = String(cardNumber || '').replace(/\D/g, '');
  if (digits.length < 13 || digits.length > 19) return false;

  let sum = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let digit = parseInt(digits[i], 10);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
};

const isCardType = (type) => type === 'credit_prepaid_card' || type === 'debit_card';

export const useAddPaymentAccountDialog = ({ onSuccess } = {}) => {
  const { showAlert } = useUI();
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState(INITIAL_FORM_STATE);
  const [captchaId, setCaptchaId] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleOpen = useCallback(() => {
    setFormData(INITIAL_FORM_STATE);
    setCaptchaId('');
    setErrors({});
    setOpen(true);
  }, []);

  const handleClose = useCallback(() => {
    if (submitting) return;
    setOpen(false);
  }, [submitting]);

  const handleChange = useCallback((field) => (e) => {
    const rawValue = e.target.value;
    setFormData((prev) => {
      if (field === 'type') {
        const nextAccountNumber = isCardType(rawValue)
          ? formatCardNumber(prev.accountNumber)
          : prev.accountNumber.replace(/\D/g, '').slice(0, 18);
        return { ...prev, type: rawValue, accountNumber: nextAccountNumber };
      }
      if (field === 'accountNumber') {
        const nextValue = isCardType(prev.type)
          ? formatCardNumber(rawValue)
          : rawValue.replace(/\D/g, '').slice(0, 18);
        return { ...prev, accountNumber: nextValue };
      }
      return { ...prev, [field]: rawValue };
    });
    setErrors((prev) => (prev[field] ? { ...prev, [field]: '' } : prev));
  }, []);

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      const validationErrors = {};
      const bankName = formData.bankName.trim();
      const rawAccountNumber = isCardType(formData.type)
        ? formData.accountNumber.replace(/\s+/g, '')
        : formData.accountNumber.trim();
      const captchaText = formData.captchaText.trim();

      if (!bankName || bankName.length < 2) {
        validationErrors.bankName = 'Bank name must be at least 2 characters';
      }
      if (!rawAccountNumber) {
        if (formData.type === 'bank_account') {
          validationErrors.accountNumber = 'Account number is required';
        } else if (formData.type === 'debit_card') {
          validationErrors.accountNumber = 'Debit card number is required';
        } else {
          validationErrors.accountNumber = 'Credit / Prepaid card number is required';
        }
      } else if (isCardType(formData.type)) {
        if (!/^\d{13,19}$/.test(rawAccountNumber)) {
          validationErrors.accountNumber = 'Card number must be 13 to 19 digits';
        } else if (!isValidLuhn(rawAccountNumber)) {
          validationErrors.accountNumber =
            formData.type === 'debit_card'
              ? 'Invalid debit card number'
              : 'Invalid credit / prepaid card number';
        }
      } else if (!/^\d{9,18}$/.test(rawAccountNumber)) {
        validationErrors.accountNumber = 'Bank account number must be 9 to 18 digits';
      }
      if (!formData.type) {
        validationErrors.type = 'Please select a type';
      }
      if (formData.type === 'credit_prepaid_card') {
        const day = parseInt(String(formData.statementGenerationDate || ''), 10);
        if (Number.isNaN(day) || day < 1 || day > 31) {
          validationErrors.statementGenerationDate = 'Please enter a valid day between 1 and 31';
        }
      }
      if (!captchaText) {
        validationErrors.captchaText = 'Please enter the CAPTCHA code';
      }

      if (Object.keys(validationErrors).length > 0) {
        setErrors(validationErrors);
        return;
      }

      setSubmitting(true);
      try {
        const keyRes = await getPaymentAccountPublicKeyApi();
        const publicKey = keyRes?.data?.publicKey;
        if (!publicKey) {
          throw new Error('Unable to retrieve encryption key.');
        }

        const encryptedAccountNumber = await encryptPaymentAccountNumber(
          rawAccountNumber,
          publicKey
        );

        const res = await createUserPaymentAccountApi({
          bank_name: bankName,
          encrypted_account_number: encryptedAccountNumber,
          type: formData.type,
          statement_generation_date:
            formData.type === 'credit_prepaid_card'
              ? parseInt(String(formData.statementGenerationDate), 10)
              : null,
          captchaText,
          captchaId,
        });

        if (res.status === 'success' && res.data) {
          showAlert(res.message || 'Added successfully', 'success');
          setOpen(false);
          if (onSuccess) {
            onSuccess(res.data);
          }
        }
      } catch (error) {
        showAlert(error.response?.data?.message || 'Failed to save account / card', 'error');
      } finally {
        setSubmitting(false);
      }
    },
    [formData, captchaId, onSuccess, showAlert]
  );

  return {
    open,
    formData,
    errors,
    submitting,
    setCaptchaId,
    handleOpen,
    handleClose,
    handleChange,
    handleSubmit,
  };
};
