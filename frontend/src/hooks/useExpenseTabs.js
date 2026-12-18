import { useState, useCallback } from 'react';

export const EXPENSE_TABS = {
  ALL: 'ALL',
  CREDIT_CARD: 'CREDIT_CARD',
  ACCOUNT: 'ACCOUNT',
};

export const useExpenseTabs = (defaultTab = EXPENSE_TABS.ALL) => {
  const [activeTab, setActiveTab] = useState(defaultTab);

  const handleTabChange = useCallback((_event, newValue) => {
    setActiveTab(newValue);
  }, []);

  return {
    activeTab,
    setActiveTab,
    handleTabChange,
  };
};
