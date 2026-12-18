import { useState, useCallback } from "react";
import { getDebtByIdApi } from "../services/debt.service";
import { useUI } from "../context/UIContext";

export const useViewDebtDialog = () => {
  const { showAlert } = useUI();
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [viewDebt, setViewDebt] = useState(null);
  const [viewLoading, setViewLoading] = useState(false);

  const handleOpenViewModal = useCallback(
    async (debt) => {
      if (!debt?.id) return;
      setViewModalOpen(true);
      setViewDebt(null);
      setViewLoading(true);
      try {
        const res = await getDebtByIdApi(debt.id);
        setViewDebt(res.data || null);
      } catch (err) {
        showAlert(
          err.response?.data?.message || "Failed to load debt details.",
          "error"
        );
        setViewModalOpen(false);
      } finally {
        setViewLoading(false);
      }
    },
    [showAlert]
  );

  const handleCloseViewModal = useCallback(() => {
    setViewModalOpen(false);
    setViewDebt(null);
  }, []);

  return {
    viewModalOpen,
    viewDebt,
    viewLoading,
    handleOpenViewModal,
    handleCloseViewModal,
  };
};
