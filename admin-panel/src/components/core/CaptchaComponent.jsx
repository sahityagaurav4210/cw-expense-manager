import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Box, TextField, IconButton, Tooltip, CircularProgress } from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import SecurityIcon from '@mui/icons-material/Security';
import useAppCss from '../../hooks/css/useAppCss';

const CAPTCHA_SERVICE_URL = import.meta.env.VITE_CAPTCHA_SERVICE_URL || 'http://localhost:11905';

const CaptchaComponent = ({
  value,
  onChange,
  onCaptchaIdChange,
  disabled = false,
  error = false,
  helperText = '',
  name = 'captcha',
}) => {
  const { RequiredFieldCss } = useAppCss();
  const [imageUrl, setImageUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [fallbackCode, setFallbackCode] = useState('');
  const canvasRef = useRef(null);
  const isFetchingRef = useRef(false);

  const drawFallbackCaptcha = (code) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const grad = ctx.createLinearGradient(0, 0, canvas.width, 0);
    grad.addColorStop(0, '#f1f5f9');
    grad.addColorStop(1, '#cbd5e1');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < 5; i++) {
      ctx.strokeStyle = `#${Math.floor(Math.random() * 16777215).toString(16)}`;
      ctx.beginPath();
      ctx.moveTo(Math.random() * canvas.width, Math.random() * canvas.height);
      ctx.lineTo(Math.random() * canvas.width, Math.random() * canvas.height);
      ctx.stroke();
    }

    ctx.font = "bold 20px 'Courier New', monospace";
    ctx.fillStyle = '#000080';
    for (let i = 0; i < code.length; i++) {
      ctx.save();
      ctx.translate(18 * i + 15, 24);
      ctx.rotate((Math.random() - 0.5) * 0.4);
      ctx.fillText(code[i], 0, 0);
      ctx.restore();
    }
  };

  const generateCaptcha = useCallback(async () => {
    if (isFetchingRef.current) return;
    isFetchingRef.current = true;
    setLoading(true);
    try {
      const res = await fetch(`${CAPTCHA_SERVICE_URL}/api/v1/captcha/generate`);
      if (res.ok) {
        const data = await res.json();
        const cid = data?.details?.details?.captchaId || data?.details?.captchaId || String(Date.now());
        if (onCaptchaIdChange) onCaptchaIdChange(cid);
        setImageUrl(`${CAPTCHA_SERVICE_URL}/api/v1/captcha/image/${cid}`);
        setFallbackCode('');
      } else {
        throw new Error('Captcha service error');
      }
    } catch {
      const code = Math.random().toString(36).substring(2, 8).toUpperCase();
      const cid = `fallback_${btoa(code)}_${Date.now()}`;
      setFallbackCode(code);
      if (onCaptchaIdChange) onCaptchaIdChange(cid);
      setImageUrl('');
      setTimeout(() => drawFallbackCaptcha(code), 50);
    } finally {
      setLoading(false);
      isFetchingRef.current = false;
    }
  }, [onCaptchaIdChange]);

  useEffect(() => {
    generateCaptcha();
  }, [generateCaptcha]);

  useEffect(() => {
    const handleApiError = () => generateCaptcha();
    window.addEventListener('cw-api-error', handleApiError);
    return () => window.removeEventListener('cw-api-error', handleApiError);
  }, [generateCaptcha]);

  return (
    <Box display="flex" flexDirection="column" gap={1.5}>
      <Box display="flex" alignItems="center" gap={1}>
        <Box
          sx={{
            border: '1px solid #cbd5e1',
            borderRadius: 1.5,
            overflow: 'hidden',
            bgcolor: '#f8fafc',
            height: 65,
            minWidth: 150,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            px: 1,
          }}
        >
          {loading ? (
            <CircularProgress size={20} />
          ) : imageUrl ? (
            <img src={imageUrl} alt="CAPTCHA" style={{ height: 64, display: 'block', userSelect: 'none', width: 200 }} />
          ) : (
            <canvas ref={canvasRef} width={300} height={50} title={fallbackCode} />
          )}
        </Box>

        <Tooltip title="Reload CAPTCHA">
          <span>
            <IconButton size="small" color="primary" onClick={generateCaptcha} disabled={disabled || loading}>
              <RefreshIcon fontSize="small" />
            </IconButton>
          </span>
        </Tooltip>
      </Box>

      <TextField
        label="Enter CAPTCHA"
        name={name}
        value={value}
        onChange={onChange}
        disabled={disabled}
        required
        error={error}
        helperText={helperText}
        fullWidth
        inputProps={{ maxLength: 8 }}
        InputProps={{
          startAdornment: <SecurityIcon fontSize="small" sx={{ mr: 1, color: 'action.active' }} />,
        }}
        sx={RequiredFieldCss}
      />
    </Box>
  );
};

export default React.memo(CaptchaComponent);
