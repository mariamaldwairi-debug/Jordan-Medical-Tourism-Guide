import React from 'react';
import { useLocalization } from '../hooks/useLocalization';
// عام لاعادة الاستخدام component-----> يستخدم ايقونة وعنوان لكل كارد ومحتوى داخلي 
// داخل الكارد---> خلفية بيضاء وظل +عنوان  ومحتوى 
const Card: React.FC<{ icon: React.ReactNode; title: string; children: React.ReactNode }> = ({ icon, title, children }) => (
  <div className="bg-white p-6 rounded-lg shadow-lg hover:shadow-xl transition-shadow duration-300">
    <div className="flex items-center mb-4">
      <div className="bg-teal-100 text-teal-600 p-3 rounded-full">
        {icon}
      </div>
      <h3 className="text-xl font-bold text-gray-800 ltr:ml-4 rtl:mr-4">{title}</h3>
    </div>
    <div className="text-gray-600 space-y-4">
      {children}
    </div>
  </div>
);
// ترجمة عبر ---> t(key) 
const TouristGuide: React.FC = () => {
  const { t } = useLocalization();
//Arrays -----> تحتوي على بيانات الشركة زي الرقم زالايميل زالزيب سايت تبعهم 
  const tourCompanies = [
    { titleKey: 'toursSelect', phone: '+96265677144', website: 'https://www.select.jo/' },
    { titleKey: 'toursPetraNights', phone: '+962795509797', website: 'https://www.petranightstours.com/' },
    { titleKey: 'toursWhyJordan', phone: '+962791099122', website: 'https://www.facebook.com/p/Why-Jordan-Tours-61559454818556/' },
    { titleKey: 'toursJannah', phone: '+96264603360', website: 'https://jannah.jo/' },
    { titleKey: 'toursJett', phone: '+96265664141', website: 'https://www.jett.com.jo/' },
  ];

  const rentalCompanies = [
    { name: 'Avis', website: 'https://www.avis.com.jo/' },
    { name: 'Budget', website: 'https://www.budget.com/en/locations/jo/amman'},
    { name: 'Dollar', website: 'https://www.dollarjordan.com/' },
    { name: 'Hertz', website: 'https://www.hertz.com.jo/' },
    { name: 'Enterprise', website: 'https://www.enterprise.com/en/car-rental/locations/jordan.html' },
    { name: 'OneClickDrive', website: 'https://oneclickdrive.com/jordan' },
  ];

  const rideSharingApps = [
    { name: 'Uber', website: 'https://www.uber.com/jo/en/' },
    { name: 'Careem', website: 'https://www.careem.com/' },
    { name: 'Jeeny', website: 'https://jeeny.me/' },
    { name: 'Petra Ride', website: 'https://petraride.com/' },
  ];

  return (
    <div className="bg-gray-50 py-12">
      <div className="container mx-auto px-6">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-800 mb-2">{t('guideTitle')}</h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">{t('guideSubtitle')}</p>
          <div className="w-24 h-1 bg-teal-500 mx-auto mt-4"></div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {/* Hotels */}
          <Card 
            title={t('hotelsTitle')} 
            icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>}
          >
            <p>{t('hotelsDesc')}</p>
            <div className="flex flex-wrap items-center gap-4 mt-2">
              <a 
                href="https://www.booking.com" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="inline-block bg-teal-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-teal-600 transition-colors"
              >
                {t('hotelsBtn')}
              </a>
              <a 
                href="https://www.tripadvisor.com" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="inline-block bg-teal-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-teal-600 transition-colors"
              >
                {t('hotelsBtnTripadvisor')}
              </a>
            </div>
          </Card>

          {/* Tours card  */}
          <Card 
            title={t('toursTitle')} 
            icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>}
          >
            <p>{t('toursDesc')}</p>
            <div className="mt-4 space-y-2">
              {tourCompanies.map((company) => (
                <div key={company.titleKey} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-b-0">
                  <span className="font-medium text-teal-700">{t(company.titleKey)}</span>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <a 
                      href={`tel:${company.phone}`}
                      className="flex items-center gap-1.5 text-sm bg-teal-50 hover:bg-teal-100 text-teal-600 font-semibold py-1.5 px-3 rounded-full transition-colors"
                      aria-label={`Call ${t(company.titleKey)}`}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" /></svg>
                      <span>{t('toursCallBtn')}</span>
                    </a>
                    <a 
                      href={company.website} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="flex items-center gap-1.5 text-sm bg-teal-50 hover:bg-teal-100 text-teal-600 font-semibold py-1.5 px-3 rounded-full transition-colors"
                      aria-label={`Visit website for ${t(company.titleKey)}`}
                    >
                       <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M12.586 4.586a2 2 0 112.828 2.828l-3 3a2 2 0 01-2.828 0 1 1 0 00-1.414 1.414 4 4 0 005.656 0l3-3a4 4 0 00-5.656-5.656l-1.5 1.5a1 1 0 101.414 1.414l1.5-1.5zm-5 5a2 2 0 012.828 0 1 1 0 101.414-1.414 4 4 0 00-5.656 0l-3 3a4 4 0 105.656 5.656l1.5-1.5a1 1 0 10-1.414-1.414l-1.5 1.5a2 2 0 11-2.828-2.828l3-3z" clipRule="evenodd" /></svg>
                      <span>{t('toursWebsiteBtn')}</span>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Transportation-----> المواصلات  */}
          <div className="lg:col-span-2">
            <Card 
              title={t('transportTitle')} 
              icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10l2 2h8a1 1 0 001-1zM3 11h10" /></svg>}
            >
              <div className="space-y-6">
                <div>
                  <h4 className="font-semibold text-gray-700 mb-2">{t('rentalTitle')}</h4>
                  <p className="text-sm mb-4">{t('rentalDesc')}</p>
                  <a 
                    href="https://www.eldoradojo.com/" 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="inline-block bg-teal-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-teal-600 transition-colors mb-4"
                  >
                    {t('rentalAirportBtn')}
                  </a>
                   <h5 className="font-semibold text-gray-600 text-sm mb-2">{t('rentalCompaniesTitle')}</h5>
                   <div className="flex flex-wrap gap-2">
                        {rentalCompanies.map(company => (
                            <a 
                                key={company.name}
                                href={company.website} 
                                target="_blank" 
                                rel="noopener noreferrer" 
                                className="inline-block bg-teal-500 text-white font-semibold py-1.5 px-3 rounded-md hover:bg-teal-600 transition-colors text-sm"
                            >
                                {company.name}
                            </a>
                        ))}
                   </div>
                </div>
                <div className="border-t pt-4">
                  <h4 className="font-semibold text-gray-700 mb-1">{t('appsTitle')}</h4>
                  <p className="text-sm mb-4">{t('appsDesc')}</p>
                  <div className="flex flex-wrap gap-2">
                        {rideSharingApps.map(app => (
                            <a 
                                key={app.name}
                                href={app.website} 
                                target="_blank" 
                                rel="noopener noreferrer" 
                                className="inline-block bg-teal-500 text-white font-semibold py-1.5 px-3 rounded-md hover:bg-teal-600 transition-colors text-sm"
                            >
                                {app.name}
                            </a>
                        ))}
                   </div>
                </div>
                <div className="border-t pt-4">
                  <h4 className="font-semibold text-gray-700 mb-1">{t('taxisTitle')}</h4>
                  <p className="text-sm">{t('taxisDesc')}</p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TouristGuide;