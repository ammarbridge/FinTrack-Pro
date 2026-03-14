import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type Currency = { code: string; symbol: string; name: string };

export type Theme = 'light' | 'dark' | 'system';

interface SettingsContextType {
  currency: Currency;
  setCurrency: (c: Currency) => void;
  notifications: boolean;
  setNotifications: (n: boolean) => void;
  budgetLimit: number;
  setBudgetLimit: (l: number) => void;
  theme: Theme;
  setTheme: (t: Theme) => void;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const SettingsProvider = ({ children }: { children: ReactNode }) => {
  const [currency, setCurrency] = useState<Currency>(() => {
    const saved = localStorage.getItem('app_currency');
    return saved ? JSON.parse(saved) : { code: 'ETB', symbol: 'ETB', name: 'Ethiopian Birr' };
  });
  
  const [notifications, setNotifications] = useState<boolean>(() => {
    const saved = localStorage.getItem('app_notifications');
    return saved ? JSON.parse(saved) : true;
  });
  
  const [budgetLimit, setBudgetLimit] = useState<number>(() => {
    const saved = localStorage.getItem('app_budgetLimit');
    return saved ? parseFloat(saved) : 5000;
  });

  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem('app_theme');
    return saved ? (saved as Theme) : 'system';
  });

  useEffect(() => {
    localStorage.setItem('app_currency', JSON.stringify(currency));
  }, [currency]);

  useEffect(() => {
    localStorage.setItem('app_notifications', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem('app_budgetLimit', budgetLimit.toString());
  }, [budgetLimit]);

  useEffect(() => {
    localStorage.setItem('app_theme', theme);
    
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');

    if (theme === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      root.classList.add(systemTheme);
    } else {
      root.classList.add(theme);
    }
  }, [theme]);

  // Listen for system theme changes
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => {
      if (theme === 'system') {
        const root = window.document.documentElement;
        root.classList.remove('light', 'dark');
        root.classList.add(mediaQuery.matches ? 'dark' : 'light');
      }
    };
    
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [theme]);

  return (
    <SettingsContext.Provider value={{ currency, setCurrency, notifications, setNotifications, budgetLimit, setBudgetLimit, theme, setTheme }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) throw new Error('useSettings must be used within SettingsProvider');
  return context;
};
