// react لتكوين ال ----> component, useEffect-----> تغير خصائص الصفحة عند تغير اللغة ,useState ----> لتخزين حالة الصفحة الحالية
import React, { useState, useEffect } from 'react';
//localization يلف التطبيق كله عشان الترجمة تشتغل في اي مكان
import { LocalizationProvider, useLocalization } from './hooks/useLocalization';
//استيراد الصفحات المكونة للمشروع 
import Header from './components/Header'; import Footer from './components/Footer';
import RecommendationEngine from './components/RecommendationEngine'; import NaturalSites from './components/NaturalSites';
import ContactInfo from './components/ContactInfo'; import TouristGuide from './components/TouristGuide';
import { View } from './types';
const HeroSection: React.FC<{ setView: (view: View) => void }> = ({ setView }) => {
  const { t } = useLocalization();
  return (
    <div className="relative w-full h-[calc(100vh-80px)] overflow-hidden text-center">
      <video className="absolute inset-0 w-full h-full object-cover" autoPlay muted loop playsInline preload="metadata" >
        <source src="https://firebasestorage.googleapis.com/v0/b/jordan-medical-tourism-guide.firebasestorage.app/o/videos%2Fbackground%2FBackground.mp4?alt=media&token=e56efe01-fc2a-4b8c-b26f-e92ec3fc5913" type="video/mp4" />
      </video>
      <div className="absolute inset-0 bg-black/40"></div>
      {/* Overlayطبقة تغميق عشان يبين النص */}
      <div className="absolute inset-0 bg-black/30"></div>
      <div className="relative z-10 flex flex-col items-center justify-center h-full px-6">
        <h1 className="text-5xl md:text-6xl font-bold mb-4 animate-fade-in-down text-teal-600"> {t("heroTitle")} </h1>
        <p className="text-lg md:text-xl mb-8 max-w-3xl mx-auto animate-fade-in-up text-teal-500"> {t("heroSubtitle")} </p>
        <div className="flex flex-col sm:flex-row justify-center gap-4">
          <button onClick={() => setView(View.RECOMMENDATION)} className="bg-white text-teal-600 font-bold py-3 px-8 rounded-full hover:bg-gray-100 transform hover:scale-105 transition-all duration-300 shadow-lg" > {t("heroCta1")} </button>
          <button onClick={() => setView(View.SITES)} className="bg-transparent border-2 border-white font-bold py-3 px-8 rounded-full hover:bg-white hover:text-teal-600 transform hover:scale-105 transition-all duration-300 shadow-lg text-white" > {t("heroCta2")} </button>
        </div>
      </div>
    </div>);
};
// main app ----> المتحك الرئيسي بالتنقل واللغة 
const MainApp: React.FC = () => {
  const [view, setView] = useState<View>(View.HOME); const { language } = useLocalization();
  // useEffect ---> لتغير اتجاه الصفحات يمين وشمال حسب اللغة   dir --> بتغير عربي وانجليزي من هون دعمنا لغة العربية
  useEffect(() => { document.documentElement.lang = language; document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr'; }, [language]);
  const renderView = () => {
    switch (view) {
      case View.RECOMMENDATION:
        return <RecommendationEngine setView={setView} />;
      case View.SITES:
        return <NaturalSites />;
      case View.INFO:
        return <ContactInfo />;
      case View.GUIDE:
        return <TouristGuide />;
      case View.HOME:
      default:
        return <HeroSection setView={setView} />;
    }
  };
  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <Header setView={setView} currentView={view} />
      <main className="flex-grow"> {renderView()}
      </main>
    </div>);
};
const App: React.FC = () => {
  return (
    <LocalizationProvider> <MainApp />
    </LocalizationProvider>);
};
export default App;