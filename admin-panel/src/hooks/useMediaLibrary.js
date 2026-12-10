import { useState, useEffect, useCallback, useMemo } from "react";
import {
  getMediaLibraryApi,
  toggleMediaVisibilityApi,
  softDeleteMediaApi,
} from "../services/media.service";
import { useUI } from "../context/UIContext";
import { useAuth } from "../context/AuthContext";
import { useUploadMediaDialog } from "./useUploadMediaDialog";

const getBffApiUrl = () => {
  const bffApiUrl = import.meta.env.VITE_BFF_URL || "http://localhost:4000/api/v1";
  return bffApiUrl.replace(/\/+$/, "");
};

export const useMediaLibrary = () => {
  const { showAlert } = useUI();
  const { accessToken } = useAuth();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterTab, setFilterTab] = useState("ALL"); // 'ALL' | 'DOCUMENT' | 'IMAGE'

  const [confirmDialog, setConfirmDialog] = useState({
    open: false,
    actionType: null, // 'TOGGLE_VISIBILITY' | 'SOFT_DELETE'
    heading: "",
    text: "",
    okBtnTxt: "Yes, Confirm",
    targetItem: null,
    nextVisibility: null,
    loading: false,
  });

  const fetchMedia = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getMediaLibraryApi();
      if (res.status === "success") {
        setItems(res.data || []);
      }
    } catch (err) {
      showAlert(err.response?.data?.message || "Failed to load media library.", "error");
    } finally {
      setLoading(false);
    }
  }, [showAlert]);

  useEffect(() => {
    fetchMedia();
  }, [fetchMedia]);

  const uploadDialog = useUploadMediaDialog({
    onSuccess: fetchMedia,
  });

  const filteredItems = useMemo(() => {
    if (filterTab === "ALL") return items;
    return items.filter((item) => item.media_type === filterTab);
  }, [items, filterTab]);

  const requestToggleVisibility = (item) => {
    const nextVisibility = item.visibility === "PUBLIC" ? "PRIVATE" : "PUBLIC";
    setConfirmDialog({
      open: true,
      actionType: "TOGGLE_VISIBILITY",
      heading: `Make ${nextVisibility === "PUBLIC" ? "Public" : "Private"}`,
      text: `Are you sure you want to change visibility of "${item.title}" to ${nextVisibility}?`,
      okBtnTxt: `Yes, Make ${nextVisibility === "PUBLIC" ? "Public" : "Private"}`,
      targetItem: item,
      nextVisibility,
      loading: false,
    });
  };

  const requestSoftDelete = (item) => {
    setConfirmDialog({
      open: true,
      actionType: "SOFT_DELETE",
      heading: "Delete Document / Media",
      text: `Are you sure you want to delete "${item.title}" (${item.original_name})?`,
      okBtnTxt: "Yes, Delete",
      targetItem: item,
      nextVisibility: null,
      loading: false,
    });
  };

  const cancelConfirm = () => {
    if (!confirmDialog.loading) {
      setConfirmDialog((prev) => ({ ...prev, open: false, targetItem: null }));
    }
  };

  const executeConfirm = async () => {
    const { actionType, targetItem, nextVisibility } = confirmDialog;
    if (!targetItem) return;

    setConfirmDialog((prev) => ({ ...prev, loading: true }));
    try {
      let res;
      if (actionType === "TOGGLE_VISIBILITY") {
        res = await toggleMediaVisibilityApi(targetItem.id, nextVisibility);
      } else if (actionType === "SOFT_DELETE") {
        res = await softDeleteMediaApi(targetItem.id);
      }

      setConfirmDialog({
        open: false,
        actionType: null,
        heading: "",
        text: "",
        okBtnTxt: "Yes, Confirm",
        targetItem: null,
        nextVisibility: null,
        loading: false,
      });

      showAlert(res?.message || "Action completed successfully.", "success");
      await fetchMedia();
    } catch (err) {
      setConfirmDialog((prev) => ({ ...prev, loading: false }));
      showAlert(err.response?.data?.message || "Failed to process action.", "error");
    }
  };

  const getMediaHttpUrl = useCallback(
    (item) => {
      const apiBase = getBffApiUrl();
      if (item.visibility === "PUBLIC" && item.stored_name) {
        return `${apiBase}/uploads/medias/${encodeURIComponent(item.stored_name)}`;
      }
      const privateBase = `${apiBase}/admin/media/${item.id}/file`;
      if (accessToken) {
        return `${privateBase}?token=${encodeURIComponent(accessToken)}`;
      }
      return privateBase;
    },
    [accessToken]
  );

  const handleViewFile = useCallback(
    (item) => {
      const url = getMediaHttpUrl(item);
      window.open(url, "_blank", "noopener,noreferrer");
    },
    [getMediaHttpUrl]
  );

  const handleCopyUrl = useCallback(
    async (item) => {
      const url = getMediaHttpUrl(item);
      try {
        await navigator.clipboard.writeText(url);
        showAlert(
          item.visibility === "PUBLIC"
            ? "Public HTTP URL copied to clipboard!"
            : "Private HTTP URL (with auth token) copied to clipboard!",
          "success"
        );
      } catch {
        showAlert(`URL: ${url}`, "info");
      }
    },
    [getMediaHttpUrl, showAlert]
  );

  return {
    items,
    filteredItems,
    loading,
    filterTab,
    setFilterTab,
    confirmDialog,
    uploadDialog,
    fetchMedia,
    requestToggleVisibility,
    requestSoftDelete,
    cancelConfirm,
    executeConfirm,
    handleViewFile,
    handleCopyUrl,
  };
};
