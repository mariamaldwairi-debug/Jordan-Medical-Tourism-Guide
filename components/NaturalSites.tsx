import React, { useEffect, useMemo, useState } from "react";
import { useLocalization } from "../hooks/useLocalization";
//تجيب البيانات من الداتا بيز
import { getNaturalSites } from "../services/naturalSitesService";
//نوع البيانات الاساسي للموقع من ملف ---> types
import type { NaturalSite as NaturalSiteType } from "../types";

/* icons نفس ما عندك */
const PhoneIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className || "h-4 w-4"} viewBox="0 0 20 20" fill="currentColor">
    <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
  </svg>
);

const EmailIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className || "h-4 w-4"} viewBox="0 0 20 20" fill="currentColor">
    <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
    <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
  </svg>
);

const WebIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className || "h-4 w-4"} viewBox="0 0 20 20" fill="currentColor">
    <path
      fillRule="evenodd"
      d="M12.586 4.586a2 2 0 112.828 2.828l-3 3a2 2 0 01-2.828 0 1 1 0 00-1.414 1.414 4 4 0 005.656 0l3-3a4 4 0 00-5.656-5.656l-1.5 1.5a1 1 0 101.414 1.414l1.5-1.5zm-5 5a2 2 0 012.828 0 1 1 0 101.414-1.414 4 4 0 00-5.656 0l-3 3a4 4 0 105.656 5.656l1.5-1.5a1 1 0 10-1.414-1.414l-1.5 1.5a2 2 0 11-2.828-2.828l3-3z"
      clipRule="evenodd"
    />
  </svg>
);

const LocationIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className || "h-4 w-4"} viewBox="0 0 20 20" fill="currentColor">
    <path
      fillRule="evenodd"
      d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"
      clipRule="evenodd"
    />
  </svg>
);

/* ---------- helpers(asArray/asText) ---------- */
// تمنع حدوث crashes ----> لو البيانات ناقصه او نوعها غلط
type Lang = "ar" | "en";

const asArray = (v: any) => (Array.isArray(v) ? v : []);
const asText = (v: any) => (typeof v === "string" ? v : "");

// supports string or {ar,en}
const pickText = (v: any, lang: Lang) => {
  if (!v) return "";
  if (typeof v === "string") return v;
  if (typeof v === "object") return asText(v?.[lang] ?? v?.en ?? v?.ar);
  return "";
};
// يرجع عنوان الموقع 
const pickSiteTitle = (site: any, lang: Lang) => {
  // most common: location { nameAr, nameEn }
  const loc = site?.location;
  if (loc && typeof loc === "object") {
    return lang === "ar" ? asText(loc?.nameAr) : asText(loc?.nameEn);
  }
  // fallback: title field (string or bilingual)
  return pickText(site?.title, lang);
};

const pickLatLng = (site: any) => {
  const lat = site?.location?.lat ?? site?.coordinates?.lat ?? site?.lat;
  const lng = site?.location?.lng ?? site?.coordinates?.lng ?? site?.lng;
  return {
    lat: typeof lat === "number" ? lat : 31.95,
    lng: typeof lng === "number" ? lng : 35.91,
  };
};

/* Tabs from DB  */
const BenefitsTabFromDb: React.FC<{ site: NaturalSiteType & Record<string, any>; language: Lang }> = ({ site, language }) => {
  const sections = (site as any)?.benefits?.[language]?.sections ?? (site as any)?.benefits?.sections;
  if (!sections?.length)
    return (
      <p className="text-gray-600 leading-relaxed">
        {language === "ar" ? "لا توجد فوائد متاحة." : "No benefits available."}
      </p>
    );

  return (
    <div className="space-y-6 text-gray-600 leading-relaxed">
      {sections.map((section: any, idx: number) => (
        <div key={idx} className="space-y-2">
          <h4 className="font-semibold text-lg text-teal-700">{section.title}</h4>

          {Array.isArray(section.items) && (
            <ul className="list-disc list-inside space-y-1">
              {section.items.map((item: string, i: number) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          )}

          {section.description && <p>{section.description}</p>}
        </div>
      ))}
    </div>
  );
};

const InfoTabFromDb: React.FC<{ site: NaturalSiteType & Record<string, any>; language: Lang }> = ({ site, language }) => {
  const info = (site as any)?.info?.[language] ?? (site as any)?.info;
  if (!info)
    return (
      <p className="text-gray-600 leading-relaxed">
        {language === "ar" ? "لا توجد معلومات متاحة." : "No info available."}
      </p>
    );

  if (Array.isArray(info?.sections)) {
    return (
      <div className="space-y-6">
        {info.sections.map((sec: any, idx: number) => (
          <section key={idx} className="bg-teal-50 p-4 rounded-lg">
            <h3 className="text-xl font-bold text-gray-800 mb-3">{sec.title}</h3>

            {Array.isArray(sec.items) ? (
              <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
                {sec.items.map((it: any, i: number) => (
                  <li key={i}>{typeof it === "string" ? it : JSON.stringify(it)}</li>
                ))}
              </ul>
            ) : sec.content ? (
              <p className="text-sm text-gray-700 whitespace-pre-line">{sec.content}</p>
            ) : (
              <pre className="text-xs bg-white/60 p-3 rounded-md overflow-auto">{JSON.stringify(sec, null, 2)}</pre>
            )}
          </section>
        ))}
      </div>
    );
  }

  if (typeof info === "string") {
    return <p className="text-gray-600 leading-relaxed whitespace-pre-line">{info}</p>;
  }

  return <pre className="text-xs bg-gray-50 p-4 rounded-md overflow-auto">{JSON.stringify(info, null, 2)}</pre>;
};

const NaturalSites: React.FC = () => {
  const { t, language } = useLocalization();
  const lang = (language === "ar" ? "ar" : "en") as Lang;
// states ----> لتحمل وادارة الخطأ
  const [sites, setSites] = useState<(NaturalSiteType & Record<string, any>)[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
// states ----> الموقع المختار والتب الحالي وصورة الموقع الحالي
  const [selectedSiteId, setSelectedSiteId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"overview" | "benefits" | "info">("overview");
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
// جلب البيانات من الداتا بيز
  useEffect(() => {
    const fetchSites = async () => {
      try {
        setLoading(true);
        setError(null);

        const result = await getNaturalSites();
        setSites((result as any) || []);

        if ((result as any)?.length) {
          setSelectedSiteId(String((result as any)[0]?.id ?? "0"));
        }
      } catch (e: any) {
        console.error("FETCH SITES ERROR:", e);
        setError(e?.message || "Failed to load data from Firestore.");
      } finally {
        setLoading(false);
      }
    };

    fetchSites();
  }, []);
// يحسب الموقع المختار بكفاءة
  const selectedSite = useMemo(() => {
    if (!sites.length) return null;
    const found = sites.find((s) => String((s as any).id) === String(selectedSiteId));
    return found ?? sites[0] ?? null;
  }, [sites, selectedSiteId]);

  const handleSelectSite = (id?: string) => {
    if (!id) return;
    setSelectedSiteId(String(id));
    setCurrentImageIndex(0);
    setActiveTab("overview");
  };
// صور الموقع وباخذ الصور من الداتا بيز
  const images = asArray((selectedSite as any)?.images).filter((x: any) => typeof x === "string" && x.trim().length);
  const hasImages = images.length > 0;

  const nextImage = () => {
    if (!hasImages) return;
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    if (!hasImages) return;
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const title = selectedSite ? pickSiteTitle(selectedSite, lang) : "";
  const overview =
    selectedSite ? pickText((selectedSite as any)?.overview, lang) || pickText((selectedSite as any)?.overviewKey, lang) : "";

  const { lat, lng } = selectedSite ? pickLatLng(selectedSite) : { lat: 31.95, lng: 35.91 };
// يعرض محتوى التاب 
  const renderTabContent = () => {
    if (!selectedSite) return null;

    switch (activeTab) {
      case "benefits":
        return <BenefitsTabFromDb site={selectedSite} language={lang} />;
      case "info":
        return <InfoTabFromDb site={selectedSite} language={lang} />;
      case "overview":
      default:
        return (
          <p className="text-gray-600 leading-relaxed whitespace-pre-line">
            {overview || (lang === "ar" ? "لا يوجد وصف متاح." : "No overview available.")}
          </p>
        );
    }
  };

  // ✅ Loading
  if (loading) return <div className="text-center py-20">{lang === "ar" ? "جاري التحميل..." : "Loading..."}</div>;

  // ✅ Error
  if (error) {
    return (
      <div className="text-center py-20">
        <p className="text-red-600 font-semibold mb-2">{lang === "ar" ? "خطأ" : "Error"}</p>
        <p className="text-gray-700">{error}</p>
        <p className="text-gray-500 mt-3 text-sm">
          {lang === "ar"
            ? 'إذا طالع عندك "Missing or insufficient permissions" معناته Rules مانعة القراءة.'
            : 'If you see "Missing or insufficient permissions", Firestore rules are blocking reads.'}
        </p>
      </div>
    );
  }

  // ✅ Empty state
  if (!sites.length) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-700 font-semibold">{lang === "ar" ? "لا يوجد مواقع." : "No sites found."}</p>
        <p className="text-gray-500 text-sm mt-2">
          {lang === "ar"
            ? "تأكدي إن الداتا موجودة داخل document: healing_Sites / sites / data (array)"
            : "Make sure data exists at: healing_Sites / sites / data (array)"}
        </p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-6 py-12">
      <div className="text-center mb-12">
        <h2 className="text-4xl font-bold text-gray-800 mb-2">{t("sitesTitle")}</h2>
        <p className="text-lg text-gray-600 max-w-3xl mx-auto">{t("sitesSubtitle")}</p>
        <div className="w-24 h-1 bg-teal-500 mx-auto mt-4"></div>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar---> قائمة المواقع  */}
        <aside className="md:w-1/4 flex-shrink-0">
          <div className="bg-white p-4 rounded-lg shadow-md sticky top-24">
            <h3 className="text-lg font-bold text-gray-800 mb-4 border-b pb-2">
              {lang === "ar" ? "الوجهات" : "Destinations"}
            </h3>

            <ul className="space-y-2">
              {sites.map((site, idx) => {
                const siteId = String((site as any).id ?? idx);
                const label = pickSiteTitle(site, lang);

                return (
                  <li key={siteId}>
                    <button
                      onClick={() => handleSelectSite(siteId)}
                      className={`w-full text-start px-4 py-2 rounded-md transition-colors duration-200 ${
                        String((selectedSite as any)?.id) === String(siteId)
                          ? "bg-teal-500 text-white font-semibold shadow"
                          : "text-gray-700 hover:bg-gray-100"
                      }`}
                    >
                      {label || siteId}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </aside>

        {/* Main Content ----> صورة كبيرة ومحتوى التاب والخريطة */}
        <main className="md:w-3/4 bg-white p-6 rounded-lg shadow-lg">
          {/* Image Gallery */}
          <div className="relative w-full h-[55vh] overflow-hidden">
            <img
              src={hasImages ? images[currentImageIndex] : "https://picsum.photos/800/600"}
              alt={title || "site"}
              className="w-full h-full object-cover"
            />

            {hasImages && images.length > 1 && (
              <>
                <button
                  onClick={prevImage}
                  className="absolute top-1/2 left-2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-75"
                  aria-label="Previous image"
                >
                  &lt;
                </button>
                <button
                  onClick={nextImage}
                  className="absolute top-1/2 right-2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-75"
                  aria-label="Next image"
                >
                  &gt;
                </button>
              </>
            )}
          </div>

          <h2 className="text-3xl font-bold text-gray-800 mb-4">{title || (lang === "ar" ? "موقع طبيعي" : "Natural Site")}</h2>

          {/* Tabs */}
          <div className="border-b border-gray-200 mb-4">
            <nav className="-mb-px flex space-x-6 rtl:space-x-reverse" aria-label="Tabs">
              <button
                onClick={() => setActiveTab("overview")}
                className={`whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm ${
                  activeTab === "overview"
                    ? "border-teal-500 text-teal-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                {t("overviewTab")}
              </button>

              <button
                onClick={() => setActiveTab("benefits")}
                className={`whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm ${
                  activeTab === "benefits"
                    ? "border-teal-500 text-teal-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                {t("benefitsTab")}
              </button>

              <button
                onClick={() => setActiveTab("info")}
                className={`whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm ${
                  activeTab === "info"
                    ? "border-teal-500 text-teal-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                {t("infoTab")}
              </button>
            </nav>
          </div>

          <div className="min-h-[150px]">{renderTabContent()}</div>

          {/* Map Google map iframe */}
          <div className="mt-8">
            <h3 className="text-xl font-bold text-gray-800 mb-4">{t("mapTitle")}</h3>

            <div className="rounded-lg overflow-hidden border">
              <iframe
                title={title || "map"}
                src={`https://maps.google.com/maps?q=${lat},${lng}&z=13&output=embed&hl=${lang}`}
                width="100%"
                height="350"
                style={{ border: 0 }}
                allowFullScreen={false}
                loading="lazy"
              ></iframe>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default NaturalSites;
