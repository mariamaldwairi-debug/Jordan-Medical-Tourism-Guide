import React from 'react';
import { useLocalization } from '../hooks/useLocalization';
// كل النصوص من ملفات الترجمة 
const ContactInfo: React.FC = () => {
  const { t } = useLocalization();
// array خزنا البيانات في + map وبعدين استخمنا للعرض 
  const infoItems = [
    {
      icon: <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>,
      title: t('emergency'),
      details: [
        <span key="1" className="flex justify-center items-center gap-2">{t('police')}: <strong className="font-mono">911</strong></span>,
        <span key="2" className="flex justify-center items-center gap-2">{t('ambulance')}: <strong className="font-mono">193</strong></span>,
        <span key="3" className="flex justify-center items-center gap-2">{t('civilDefense')}: <strong className="font-mono">199</strong></span>
      ]
    },
    {
      icon: <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path></svg>,
      title: t('support'),
      details: [
        <span key="hotline" className="flex justify-center items-center gap-2">{t('supportHotline')}: <strong className="font-mono">{t('supportHotlineNumber')}</strong></span>,
        <span key="help" className="flex justify-center items-center gap-2">{t('supportHelp')}: <strong className="font-mono ltr:tracking-wider rtl:tracking-normal"><span dir="ltr">+962 575555079</span></strong></span>,
        <span key="email">{t('supportEmail')}</span>
      ]
    }
  ];

  return (
    <div className="bg-gray-50 py-12">
      <div className="container mx-auto px-6">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-800 mb-2">{t('infoTitle')}</h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">{t('infoSubtitle')}</p>
          <div className="w-24 h-1 bg-teal-500 mx-auto mt-4"></div>
        </div>

        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
          {infoItems.map((item, index) => (
            <div key={index} className="bg-white p-6 rounded-lg shadow-md text-center flex flex-col items-center">
              <div className="bg-teal-500 rounded-full p-4 mb-4">
                {item.icon}
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">{item.title}</h3>
              <div className="text-gray-600 space-y-1">
                {item.details.map((detail, i) => (
                  <p key={i}>{detail}</p>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ContactInfo;