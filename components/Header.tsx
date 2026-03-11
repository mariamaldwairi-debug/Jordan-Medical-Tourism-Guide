import React, { useState } from "react";
//للترجمة
import { useLocalization } from "../hooks/useLocalization";
import { View } from "../types";
// لمعرفة اي صفحة مفعلة الهيدر لازم يعرف الصفحة الحالية عشان يغير الستايل ويعطي المستخدم فيد باك بصري
interface HeaderProps {
  setView: (view: View) => void;
  currentView: View;
}

const Header: React.FC<HeaderProps> = ({ setView, currentView }) => {
  const { language, setLanguage, t } = useLocalization();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
// زر واحد يبدل بين عربي وانجليزي 
  const toggleLanguage = () => {
    setLanguage(language === "en" ? "ar" : "en");
  };
// عناصر التنقل  Navigation Items
  const navItems = [
    { key: View.HOME, label: t("navHome") },
    { key: View.RECOMMENDATION, label: t("navRecommendation") },
    { key: View.SITES, label: t("navSites") },
    { key: View.GUIDE, label: t("navGuide") },
    { key: View.INFO, label: t("navInfo") },
  ];
// دالة التنقل
  const goTo = (v: View) => {
    setView(v);
    setIsMenuOpen(false); // always close mobile menu
  };

  const langButtonLabel = language === "en" ? "AR" : "EN"; //  clearer UX

  return (
    <header className="bg-white shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-6 py-4 flex justify-between items-center">
        <div
          className="flex items-center gap-2 cursor-pointer"
          onClick={() => goTo(View.HOME)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") goTo(View.HOME);
          }}
        >
          <svg
            className="w-8 h-8 text-teal-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
          </svg>
          <div className="text-2xl font-bold text-teal-600">{t("appName")}</div>
        </div>

        <nav className="hidden md:flex items-center space-x-3 rtl:space-x-reverse">
          {navItems.map((item) => (
            <button
              key={item.key}
              onClick={() => setView(item.key)}
              className={`px-4 py-2 text-gray-600 hover:text-teal-600 transition-colors duration-300 ${
                currentView === item.key ? "text-teal-600 font-semibold border-b-2 border-teal-500" : ""
              }`}
            >
              {item.label}
            </button>
          ))}

          <button
            onClick={toggleLanguage}
            className="bg-teal-500 text-white font-semibold py-2 px-4 rounded-full hover:bg-teal-600 transition-all duration-300"
            aria-label={t("language")}
            title={t("language")}
          >
            {langButtonLabel}
          </button>
        </nav>

        <div className="md:hidden flex items-center">
          <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="text-gray-600 focus:outline-none" aria-label="menu">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16m-7 6h7"></path>
            </svg>
          </button>
        </div>
      </div>

      {isMenuOpen && (
        <div className="md:hidden bg-white py-2">
          {navItems.map((item) => (
            <button
              key={item.key}
              onClick={() => goTo(item.key)}
              className={`block w-full text-start px-6 py-2 text-gray-600 hover:bg-teal-50 ${
                currentView === item.key ? "font-semibold text-teal-600" : ""
              }`}
            >
              {item.label}
            </button>
          ))}

          <div className="px-6 py-2">
            <button
              onClick={toggleLanguage}
              className="w-full bg-teal-500 text-white font-semibold py-2 px-4 rounded-md hover:bg-teal-600 transition-all duration-300"
              aria-label={t("language")}
              title={t("language")}
            >
              {t("language")} ({langButtonLabel})
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
// تصدير المكون لاستخدامه في app.tsx
export default Header;
