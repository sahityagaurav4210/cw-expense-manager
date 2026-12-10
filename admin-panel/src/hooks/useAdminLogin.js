import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  loginAdminApi,
  verifyOtpApi,
  resendOtpApi,
  switchLogin2faMethodApi,
} from "../services/auth.service";
import { useUI } from "../context/UIContext";
import { useAuth } from "../context/AuthContext";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const useAdminLogin = () => {
  const { showAlert } = useUI();
  const { setAuth } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState("CREDENTIALS");
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    captcha: "",
  });
  const [captchaId, setCaptchaId] = useState("");
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // OTP / 2FA states
  const [twoFactorMethod, setTwoFactorMethod] = useState("EMAIL");
  const [tempToken, setTempToken] = useState("");
  const [otpEmail, setOtpEmail] = useState("");
  const [defaultOtp, setDefaultOtp] = useState(undefined);
  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState("");
  const [otpLoading, setOtpLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    let timer;
    if (resendCooldown > 0) {
      timer = setInterval(() => {
        setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const handleChange = (field) => (e) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: null }));
    }
  };

  const validateCredentials = () => {
    const nextErrors = {};
    if (!formData.email || !EMAIL_REGEX.test(formData.email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (!formData.password || formData.password.length < 1) {
      nextErrors.password = "Password is required.";
    }
    if (!formData.captcha || formData.captcha.trim().length === 0) {
      nextErrors.captcha = "CAPTCHA verification code is required.";
    }
    return nextErrors;
  };

  const handleSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setErrors({});

    const validationErrors = validateCredentials();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      showAlert("Please enter all required fields.", "error");
      return;
    }

    setLoading(true);
    try {
      const res = await loginAdminApi({ ...formData, captchaId });

      if (res.data?.requiresOtp) {
        setTwoFactorMethod(res.data.twoFactorMethod || "EMAIL");
        setTempToken(res.data.tempToken);
        setOtpEmail(res.data.email || formData.email);
        setDefaultOtp(res.data.defaultOtp);
        setStep("OTP");
        setResendCooldown(30);
        showAlert(
          res.message || "Please complete two-factor authentication to continue.",
          "info"
        );
      } else if (res.data?.user) {
        if ((res.data.user.role || "").toUpperCase() !== "ADMIN") {
          showAlert("Access denied: Administrator privileges required.", "error");
          return;
        }
        setAuth({ user: res.data.user, accessToken: res.data.accessToken });
        showAlert("Admin login successful!", "success");
        navigate("/home", { replace: true });
      }
    } catch (err) {
      setFormData((prev) => ({ ...prev, captcha: "" }));
      showAlert(err.response?.data?.message || err.message || "Login failed.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifiedSuccess = (data) => {
    if (!data?.user || (data.user.role || "").toUpperCase() !== "ADMIN") {
      showAlert("Access denied: This portal is restricted to system administrators.", "error");
      setStep("CREDENTIALS");
      return;
    }
    setAuth({ user: data.user, accessToken: data.accessToken });
    showAlert("Welcome to Expense Manager Admin Panel!", "success");
    navigate("/home", { replace: true });
  };

  const handleVerifyOtp = async (otpToVerify = otp) => {
    const trimmed = (otpToVerify || "").trim();
    if (trimmed.length !== 6) {
      setOtpError("Please enter the complete 6-digit verification code.");
      return;
    }

    setOtpLoading(true);
    setOtpError("");
    try {
      const res = await verifyOtpApi({ tempToken, otp: trimmed });
      if (res.status === "success" && res.data) {
        handleVerifiedSuccess(res.data);
      }
    } catch (err) {
      setOtpError(err.response?.data?.message || "Invalid or expired verification code.");
    } finally {
      setOtpLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0) return;
    try {
      const res = await resendOtpApi({ tempToken });
      if (res.data?.defaultOtp) setDefaultOtp(res.data.defaultOtp);
      setResendCooldown(30);
      showAlert(res.message || "A new OTP has been sent to your email.", "success");
    } catch (err) {
      showAlert(err.response?.data?.message || "Failed to resend OTP.", "error");
    }
  };

  const handleSwitch2faMethod = async () => {
    try {
      const res = await switchLogin2faMethodApi({ tempToken });
      if (res.status === "success" && res.data) {
        setTwoFactorMethod(res.data.twoFactorMethod);
        if (res.data.defaultOtp) setDefaultOtp(res.data.defaultOtp);
        setOtp("");
        setOtpError("");
        showAlert(res.message || "2FA method switched.", "info");
      }
    } catch (err) {
      showAlert(err.response?.data?.message || "Failed to switch 2FA method.", "error");
    }
  };

  const handleBackToLogin = () => {
    setStep("CREDENTIALS");
    setOtp("");
    setOtpError("");
    setTempToken("");
    setFormData((prev) => ({ ...prev, captcha: "" }));
  };

  return {
    step,
    formData,
    setCaptchaId,
    errors,
    loading,
    handleChange,
    handleSubmit,
    twoFactorMethod,
    tempToken,
    otpEmail,
    defaultOtp,
    otp,
    setOtp,
    otpError,
    otpLoading,
    resendCooldown,
    handleVerifyOtp,
    handleResendOtp,
    handleVerifiedSuccess,
    handleBackToLogin,
    handleSwitch2faMethod,
  };
};
