import axiosInstance from "../api/axiosInstance";

export const loginAdminApi = async (credentials) => {
  const response = await axiosInstance.post("/auth/login", {
    ...credentials,
    portal: "ADMIN",
  });
  return response.data;
};

export const verifyOtpApi = async ({ tempToken, otp }) => {
  const response = await axiosInstance.post("/auth/verify-otp", { tempToken, otp });
  return response.data;
};

export const resendOtpApi = async ({ tempToken, captchaText, captchaId }) => {
  const response = await axiosInstance.post("/auth/resend-otp", {
    tempToken,
    captchaText,
    captchaId,
  });
  return response.data;
};

export const switchLogin2faMethodApi = async ({ tempToken }) => {
  const response = await axiosInstance.post("/auth/switch-2fa", { tempToken });
  return response.data;
};

export const getMeApi = async () => {
  const response = await axiosInstance.get("/users/get-me");
  return response.data;
};

export const logoutAdminApi = async () => {
  const response = await axiosInstance.post("/auth/logout");
  return response.data;
};
