import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';

export interface Tab {
  id: string;
  type: 'home' | 'pet' | 'appointment' | 'bill';
  title: string;
  data?: any; // Optional - HOME tab doesn't need data
  isPermanent?: boolean; // HOME tab can't be closed
}

interface TabContextType {
  tabs: Tab[];
  activeTabId: string | null;
  openTab: (tab: Omit<Tab, 'id'>) => void;
  closeTab: (tabId: string) => void;
  setActiveTab: (tabId: string) => void;
  closeAllTabs: () => void;
}

const TabContext = createContext<TabContextType | undefined>(undefined);

export function TabProvider({ children }: { children: React.ReactNode }) {
  const [tabs, setTabs] = useState<Tab[]>([]);
  const [activeTabId, setActiveTabId] = useState<string | null>(null);

  // Initialize with HOME tab on mount
  useEffect(() => {
    const homeTab: Tab = {
      id: 'home',
      type: 'home',
      title: 'HOME',
      isPermanent: true,
    };
    
    setTabs([homeTab]);
    setActiveTabId('home');
  }, []);

  const openTab = useCallback((newTab: Omit<Tab, 'id'>) => {
    const tabId = newTab.type === 'home' 
      ? 'home' 
      : `${newTab.type}-${newTab.data?.id || Date.now()}`;
    
    setTabs((currentTabs) => {
      // Check if tab already exists
      const existingTab = currentTabs.find(t => t.id === tabId);
      if (existingTab) {
        // Just activate the existing tab
        setActiveTabId(tabId);
        return currentTabs;
      }
      
      // Add new tab after HOME tab
      const tab: Tab = { ...newTab, id: tabId };
      setActiveTabId(tabId);
      return [...currentTabs, tab];
    });
  }, []);

  const closeTab = useCallback((tabId: string) => {
    setTabs((currentTabs) => {
      // Don't allow closing the HOME tab
      const tabToClose = currentTabs.find(t => t.id === tabId);
      if (tabToClose?.isPermanent) {
        return currentTabs;
      }

      const filtered = currentTabs.filter(t => t.id !== tabId);
      
      // If we're closing the active tab, switch to HOME
      if (activeTabId === tabId) {
        setActiveTabId('home');
      }
      
      return filtered;
    });
  }, [activeTabId]);

  const setActiveTab = useCallback((tabId: string) => {
    setActiveTabId(tabId);
  }, []);

  const closeAllTabs = useCallback(() => {
    // Keep only the HOME tab
    setTabs((currentTabs) => currentTabs.filter(t => t.isPermanent));
    setActiveTabId('home');
  }, []);

  return (
    <TabContext.Provider value={{ tabs, activeTabId, openTab, closeTab, setActiveTab, closeAllTabs }}>
      {children}
    </TabContext.Provider>
  );
}

export function useTab() {
  const context = useContext(TabContext);
  if (!context) {
    throw new Error('useTab must be used within TabProvider');
  }
  return context;
}
