import axiosInstance from '../api/axiosInstance';

export const getAppSettingsApi = async () => {
  const response = await axiosInstance.get('/app-settings');
  return response.data;
};

export const updateAppSettingsApi = async (payload) => {
  const response = await axiosInstance.put('/app-settings', payload);
  return response.data;
};
