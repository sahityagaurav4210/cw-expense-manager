import axiosInstance from "../api/axiosInstance";

export const getMediaLibraryApi = async (params = {}) => {
  const response = await axiosInstance.get("/admin/media", { params });
  return response.data;
};

export const uploadMediaApi = async (formData) => {
  const response = await axiosInstance.post("/admin/media", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

export const toggleMediaVisibilityApi = async (id, visibility) => {
  const response = await axiosInstance.patch(`/admin/media/${id}/visibility`, {
    visibility,
  });
  return response.data;
};

export const softDeleteMediaApi = async (id) => {
  const response = await axiosInstance.delete(`/admin/media/${id}`);
  return response.data;
};

export const fetchAdminMediaBlobApi = async (id) => {
  const response = await axiosInstance.get(`/admin/media/${id}/file`, {
    responseType: "blob",
  });
  return response.data;
};
