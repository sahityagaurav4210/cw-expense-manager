import React, { useState } from "react";
import {
  Box,
  Container,
  Typography,
  TextField,
  Button,
  Paper,
  Grid,
  CircularProgress,
  InputAdornment,
  IconButton,
  Divider,
  Avatar,
  useTheme,
} from "@mui/material";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import EmailIcon from "@mui/icons-material/Email";
import KeyIcon from "@mui/icons-material/Key";
import LoginOutlinedIcon from "@mui/icons-material/LoginOutlined";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
import { useAdminLogin } from "../../hooks/useAdminLogin";
import CaptchaComponent from "../../components/core/CaptchaComponent";
import OTPWrapper from "../../components/core/OTPWrapper";
import Notes from "../../components/core/Notes";
import useAppCss from "../../hooks/css/useAppCss";

const Login = () => {
  const theme = useTheme();
  const [showPassword, setShowPassword] = useState(false);
  const { RequiredFieldCss } = useAppCss();

  const {
    step,
    formData,
    setCaptchaId,
    errors,
    loading,
    handleChange,
    handleSubmit,
    twoFactorMethod,
    otpEmail,
    defaultOtp,
    otp,
    setOtp,
    otpError,
    otpLoading,
    resendCooldown,
    handleVerifyOtp,
    handleResendOtp,
    handleBackToLogin,
    handleSwitch2faMethod,
  } = useAdminLogin();

  return (
    <Box
      sx={{
        width: "100%",
        minHeight: "100vh",
        bgcolor: "background.default",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        py: { xs: 3, sm: 6 },
        px: { xs: 2, sm: 3 },
      }}
    >
      <Container maxWidth="xs" sx={{ p: "0 !important" }}>
        <Paper
          elevation={4}
          sx={{
            p: { xs: 2.5, sm: 4 },
            borderRadius: 3,
            width: "100%",
          }}
        >
          {step === "CREDENTIALS" ? (
            <>
              <Box display="flex" flexDirection="column" alignItems="center" mb={3}>
                <Avatar
                  sx={{
                    width: 60,
                    height: 60,
                    bgcolor: "primary.main",
                    mb: 1.5,
                    boxShadow: 2,
                  }}
                >
                  <AdminPanelSettingsIcon sx={{ fontSize: 34 }} />
                </Avatar>

                <Typography variant="h5" fontWeight={700} color="primary.main" align="center">
                  Admin Portal Login
                </Typography>

                <Typography variant="body2" color="text.secondary" align="center">
                  Restricted to authorized system administrators
                </Typography>
              </Box>

              <Box component="form" onSubmit={handleSubmit} noValidate>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <TextField
                      label="Admin Email Address"
                      type="email"
                      fullWidth
                      required
                      value={formData.email}
                      onChange={handleChange("email")}
                      error={Boolean(errors.email)}
                      helperText={errors.email}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <EmailIcon fontSize="small" />
                          </InputAdornment>
                        ),
                      }}
                      sx={RequiredFieldCss}
                      autoFocus
                    />
                  </Grid>

                  <Grid item xs={12}>
                    <TextField
                      label="Password"
                      type={showPassword ? "text" : "password"}
                      fullWidth
                      required
                      value={formData.password}
                      onChange={handleChange("password")}
                      error={Boolean(errors.password)}
                      helperText={errors.password}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <KeyIcon fontSize="small" />
                          </InputAdornment>
                        ),
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              aria-label="toggle password visibility"
                              onClick={() => setShowPassword(!showPassword)}
                              onMouseDown={(e) => e.preventDefault()}
                              edge="end"
                              size="small"
                            >
                              {showPassword ? (
                                <VisibilityOff fontSize="small" />
                              ) : (
                                <Visibility fontSize="small" />
                              )}
                            </IconButton>
                          </InputAdornment>
                        ),
                      }}
                      sx={RequiredFieldCss}
                    />
                  </Grid>

                  <Grid item xs={12}>
                    <CaptchaComponent
                      value={formData.captcha}
                      onChange={handleChange("captcha")}
                      onCaptchaIdChange={setCaptchaId}
                      error={Boolean(errors.captcha)}
                      helperText={errors.captcha}
                    />
                  </Grid>

                  <Grid item xs={12} mt={1}>
                    <Button
                      type="submit"
                      variant="contained"
                      color="primary"
                      fullWidth
                      disabled={loading}
                      startIcon={
                        loading ? (
                          <CircularProgress size={18} color="inherit" />
                        ) : (
                          <LoginOutlinedIcon />
                        )
                      }
                    >
                      {loading ? "Signing in..." : "Login"}
                    </Button>
                  </Grid>
                </Grid>
              </Box>

              <Divider sx={{ my: 1.5 }} />

              <Notes
                note="All fields marked with asterisk (*) are mandatory to fill."
                noteColor={theme.palette.secondary.main}
              />
            </>
          ) : (
            <OTPWrapper
              email={otpEmail}
              defaultOtp={defaultOtp}
              twoFactorMethod={twoFactorMethod}
              otp={otp}
              otpError={otpError}
              otpLoading={otpLoading}
              resendCooldown={resendCooldown}
              onOtpChange={setOtp}
              onVerify={handleVerifyOtp}
              onResend={handleResendOtp}
              onSwitchMethod={handleSwitch2faMethod}
              onChangeAccount={handleBackToLogin}
            />
          )}
        </Paper>
      </Container>
    </Box>
  );
};

export default React.memo(Login);
