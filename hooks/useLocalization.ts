import React, { createContext, useState, useContext, ReactNode, useCallback } from 'react';
import { translations } from '../constants/localization';
//تعريف نوع اللغة
type Language = 'en' | 'ar';

interface LocalizationContextType {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: string) => string;
}
//هذا بنلف فيه التطبيق كامل ---->app.tsx
const LocalizationContext = createContext<LocalizationContextType | undefined>(undefined);

export const LocalizationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('ar');
//دالة الترجمة ---> t
  const t = useCallback((key: string): string => {
    return translations[language][key] || key;
  }, [language]);

  // Fix: Replaced JSX with React.createElement to resolve parsing errors in a .ts file.
  //الملف لازم يكون .tsx 
  return React.createElement(LocalizationContext.Provider, { value: { language, setLanguage, t } }, children);
};
//حماية+ hook جاهز للاستخدام
export const useLocalization = (): LocalizationContextType => {
  const context = useContext(LocalizationContext);
  if (!context) {
    throw new Error('useLocalization must be used within a LocalizationProvider');
  }
  return context;
}; 
/// use in any component 
/*
const { t } = useLocalization();

<h1>{t('heroTitle')}</h1>
النص يتغير حسب اللغة
*/