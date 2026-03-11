import React, { useMemo, useState } from "react";
import { useLocalization } from "../hooks/useLocalization";
// منطق التوصيه من ----> firestore 
import { getMedicalRecommendation } from "../services/recommendationService";
import { View } from "../types";
import type { Recommendation, Hospital } from "../types";
import LoadingSpinner from "./LoadingSpinner";
import RecommendationMap from "./RecommendationMap";

// قائمة كلمات ترجع ترو اذا النص يحتوي كلمة من القائمة
const isNaturalSiteQuery = (text: string) => {
  const q = (text || "").toLowerCase();

  const arHits = [
    "البحر الميت",
    "علاج بالاملاح والطين",
    "علاج مناخي",
    "ماعين",
    "حمامات ماعين",
    "شلالات ماعين",
    "عفرا",
    "علاج صدفية بالمواقع الطبيعية",
    "حمامات عفرا",
    "الحمة",
    "الحمّة",
    "الحمه",
    "الحِمّة",
    "حمامات الحمة",
    "الحمة الاردنية",
    "وادي رم",
    "طين البحر الميت",
    "ملح البحر الميت",
    "منتجع بالبحر الميت",
    "سبا بالبحر الميت",
    "مياه كبريتيه",
    "كبريتية",
    "علاج بالبخار الطبيعي",
    "علاج بالمياه الكبريتية الساخنة",
    "طبيعة هادئة ورمال مفيدة للبشرة",
    "طبيعة هادئة",
    "ينابيع",
    "شلالات",
  ];

  const enHits = [
    "dead sea",
    "maain",
    "ma'in",
    "ma'in hot springs",
    "main hot springs",
    "afra",
    "afra hot springs",
    "al himma",
    "himma",
    "wadi rum",
    "hot springs",
    "thermal waterfalls",
    "dead sea mud",
    "dead sea salt",
    "dead sea resort",
  ];

  return [...arHits, ...enHits].some((k) => q.includes(k));
};
// API قائمة كلمات تدل على سياق طبي لعمل قرار سريع ويقلل استهلاك ال 
const isMedicalContext = (text: string) => {
  const q = (text || "").toLowerCase();

  const ar = [
    "وجع",
    "ألم",
    "الم",
    "بعاني",
    "عندي",
    "اعراض",
    "أعراض",
    "علاج",
    "عملية",
    "جراحة",
    "فحص",
    "تحاليل",
    "دواء",
    "مستشفى",
    "دكتور",
    "عيادة",
  ];
  const en = [
    "pain",
    "ache",
    "symptom",
    "symptoms",
    "treatment",
    "surgery",
    "test",
    "tests",
    "medicine",
    "hospital",
    "doctor",
    "clinic",
  ];

  return [...ar, ...en].some((w) => q.includes(w.toLowerCase()));
};

const mentionedDeadSea = (text: string) => {
  const q = (text || "").toLowerCase();
  const ar = [
    "البحر الميت",
    "طين البحر الميت",
    "ملح البحر الميت",
    "سبا بالبحر الميت",
    "منتجع بالبحر الميت",
  ];
  const en = ["dead sea", "dead sea mud", "dead sea salt", "dead sea resort"];
  return [...ar, ...en].some((k) => q.includes(k.toLowerCase()));
};

type Lang = "ar" | "en";

//  fallback ما اشتغل يكون عندي في  ai اذا سيرفير ال 
const CLIENT_SPECIALTY_FALLBACK: Record<string, string[]> = {
  cancer: [
    "سرطان",
    "اورام",
    "ورم",
    "علاج كيميائي",
    "علاج اشعاعي",
    "علاج مناعي",
    "كيماوي",
    "chemotherapy",
    "radiotherapy",
    "cancer",
    "oncology",
    "tumor",
  ],
  cardiovascular: [
    "قلب",
    "شرايين",
    "ضغط",
    "ضغط الدم ",
    "ذبحه صدرية ",
    "قسطرة",
    "جلطه",
    "cardio",
    "heart",
    "angioplasty",
  ],
  dermatology: [
    "جلديه",
    "حب الشباب",
    "اكزيما",
    "صدفيه",
    "صدفية",
    "جلد ",
    "skin",
    "بهاق",
    "جلدية",
    "dermatology",
    "acne",
    "eczema",
    "psoriasis",
  ],
  infertility: [
    "خصوبه",
    "عقم",
    "تلقيح",
    "تكيس مبايض",
    "اطفال انابيب",
    "تأخر حمل",
    "حقن مجهري",
    "خصوبة",
    "ivf",
    "infertility",
    "fertility",
  ],
  obesityAndCosmetic: [
    "سمنه",
    "تكميم",
    "تحويل",
    "شفط",
    "تجميل",
    "قص معده",
    "قص معدة",
    "تحويل مسار",
    "بالون معدة",
    "سمنة",
    "جراحة سمنة",
    "نحت جسم ",
    "obesity",
    "bariatric",
    "cosmetic",
    "liposuction",
  ],
  ophthalmology: [
    "عيون",
    "نظر",
    "شبكيه",
    "شبكية",
    "قرنية",
    "قصر نظر ",
    "حول",
    "فحص نظر",
    "مياه بيضاء",
    "مياه زرقاء",
    "ليزك",
    "eyes",
    "ophthalmology",
    "retina",
    "cataract",
  ],
  orthopedics: [
    "عظام",
    "مفاصل",
    "استبدال مفصل",
    "الركبة",
    "عمود فقري",
    "ركبه",
    "استبدال ركبه",
    "انزلاق غضروفي",
    "كتف",
    "ظهر",
    "orthopedics",
    "knee",
    "joint",
    "spine",
  ],
  physicaltherapy: [
    "علاج طبيعي",
    "فيزيو",
    "تاهيل",
    "rehab",
    "physical therapy",
    "physio",
  ],
  respiratory: [
    "تنفس",
    "صدر",
    "ربو",
    "حساسيه صدر",
    "انسداد رئوي",
    "التهاب رئة",
    "سعال مزمن",
    "تنظير قصبات",
    "lungs",
    "asthma",
    "respiratory",
    "copd",
  ],
};
//يشيل التشكيل ويوحد ال أ آ إ وهذا يقلل اختلافات الكتابة 
function normalizeArabic(s: string) {
  return (s || "")
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/[أإآا]/g, "ا")
    .replace(/[يى]/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/ـ/g, "")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeEnglish(s: string) {
  return (s || "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeText(s: string, lang: Lang) {
  return lang === "ar" ? normalizeArabic(s) : normalizeEnglish(s);
}

function tokenize(s: string) {
  return (s || "")
    .split(" ")
    .map((x) => x.trim())
    .filter(Boolean);
}

function fallbackSpecialtyFromText(text: string, lang: Lang): string | null {
  const qNorm = normalizeText(text, lang);
  if (!qNorm) return null;

  const qTokens = new Set(tokenize(qNorm));

  let bestKey: string | null = null;
  let bestScore = 0;

  for (const [key, keywords] of Object.entries(CLIENT_SPECIALTY_FALLBACK)) {
    let score = 0;

    for (const kw of keywords) {
      const kwNorm = normalizeText(kw, lang);

      if (kwNorm.includes(" ")) {
        if (qNorm.includes(kwNorm)) score += 30;
        continue;
      }

      if (qTokens.has(kwNorm)) score += 20;
      else if (kwNorm.length >= 5 && qNorm.includes(kwNorm)) score += 10;
    }

    if (score >= 40) score += 10;

    if (score > bestScore) {
      bestScore = score;
      bestKey = key;
    }
  }

  return bestScore >= 20 ? bestKey : null;
}

//يرسم خمس نجوم عشان التققيم وهي افتراضي انه كله خمس نجوم  
const StarRating: React.FC<{ rating?: number }> = ({ rating = 5 }) => {
  const r = Math.max(0, Math.min(5, rating));

  return (
    <div className="flex items-center">
      {Array.from({ length: 5 }).map((_, i) => (
        <svg
          key={i}
          className={`w-5 h-5 ${
            i < Math.round(r) ? "text-yellow-400" : "text-gray-300"
          }`}
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );
};
//عرض تفاصيل المستشفيات  وفيه ذكاء تنظيف البيانات 
const HospitalCard: React.FC<{ hospital: Hospital & Record<string, any> }> = ({
  hospital,
}) => {
  const { t, language } = useLocalization();
  const [openDepartment, setOpenDepartment] = useState<string | null>(null);

  const toggleDepartment = (name?: string) => {
    if (!name) return;
    setOpenDepartment(openDepartment === name ? null : name);
  };

  const asArray = (v: any) => (Array.isArray(v) ? v : []);
  const asText = (v: any) => (typeof v === "string" ? v : "");

  const locationText =
    (hospital as any).locationName ||
    (language === "ar"
      ? asText((hospital as any)?.location?.nameAr) ||
        asText((hospital as any)?.location?.name) ||
        asText((hospital as any)?.location?.city)
      : asText((hospital as any)?.location?.nameEn) ||
        asText((hospital as any)?.location?.name) ||
        asText((hospital as any)?.location?.city)) ||
    "—";

  const normalizedDepartments = asArray(
    (hospital as any)?.departments ??
      (hospital as any)?.relatedDepartments ??
      (hospital as any)?.depts ??
      (hospital as any)?.units ??
      (hospital as any)?.specialties
  )
    .map((d: any) => ({
      name: asText(
        d?.name ??
          d?.departmentName ??
          d?.title ??
          d?.unitName ??
          d?.specialtyName
      ),
      operations: asArray(
        d?.operations ??
          d?.commonProcedures ??
          d?.procedures ??
          d?.proceduresList ??
          d?.services ??
          d?.serviceList ??
          d?.treatments
      ).filter((x: any) => typeof x === "string" && x.trim().length),
      staff: asText(
        d?.staff_summary ??
          d?.medicalStaff ??
          d?.staffSummary ??
          d?.team ??
          d?.staff ??
          d?.doctorsSummary
      ),
    }))
    .filter((d: any) => d.name);

  const normalizedReviews = asArray(
    (hospital as any)?.reviews ??
      (hospital as any)?.patientReviews ??
      (hospital as any)?.feedback
  ).map((r: any) => ({
    author: asText(r?.author ?? r?.name ?? r?.patientName),
    rating: typeof r?.rating === "number" ? r.rating : undefined,
    comment: asText(r?.comment ?? r?.text ?? r?.review ?? r?.message),
  }));

  const normalizedDoctors = asArray(
    (hospital as any)?.doctors ??
      (hospital as any)?.specializedDoctors ??
      (hospital as any)?.doctorsList ??
      (hospital as any)?.medicalTeam
  ).map((d: any) => ({
    name: asText(d?.name ?? d?.doctorName),
    specialty: asText(d?.specialty ?? d?.field ?? d?.department),
    experience: asText(d?.experience ?? d?.bio ?? d?.summary),
    email: asText(d?.email ?? d?.mail),
    phone: asText(d?.phone ?? d?.mobile),
  }));

  const features = asArray(
    (hospital as any)?.features ??
      (hospital as any)?.keyFeatures ??
      (hospital as any)?.highlights
  ).filter((x: any) => typeof x === "string");

  return (
    <div className="bg-white rounded-lg shadow-2xl overflow-hidden mb-12">
      <div className="p-8 bg-gradient-to-r from-teal-500 to-cyan-500 text-white">
        <h4 className="text-4xl font-extrabold text-white">{hospital.name}</h4>
        <p className="text-lg font-semibold text-white/90">{locationText}</p>
      </div>

      <div className="p-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <h5 className="text-xl font-semibold text-gray-800 mb-3">
              {t("hospitalOverview")}
            </h5>
            <p className="text-gray-600 mb-6">
              {asText((hospital as any)?.overview) || "-"}
            </p>

            <h5 className="text-xl font-semibold text-gray-800 mb-3">
              {t("whyThisHospital")}
            </h5>
            <p className="text-gray-600 mb-6">
              {asText((hospital as any)?.reasoning) || "-"}
            </p>

            <h5 className="text-xl font-semibold text-gray-800 mb-3">
              {t("keyFeatures")}
            </h5>
            {features.length ? (
              <ul className="list-disc list-inside text-gray-600 space-y-1">
                {features.map((feature: string, i: number) => (
                  <li key={i}>{feature}</li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-gray-500">
                {language === "ar"
                  ? "لا توجد ميزات متاحة."
                  : "No features available."}
              </p>
            )}
          </div>

          <div>
            <h5 className="text-xl font-semibold text-gray-800 mb-3">
              {t("relevantDepartments")}
            </h5>

            {normalizedDepartments.length ? (
              <div className="space-y-2 mb-6">
                {normalizedDepartments.map((dept: any, i: number) => (
                  <div key={i} className="border rounded-lg">
                    <button
                      onClick={() => toggleDepartment(dept.name)}
                      className="w-full flex justify-between items-center p-4 text-left font-semibold text-gray-700"
                    >
                      <span>{dept.name}</span>
                      <span>{openDepartment === dept.name ? "-" : "+"}</span>
                    </button>

                    {openDepartment === dept.name && (
                      <div className="p-4 border-t bg-gray-50">
                        <h6 className="font-semibold text-sm mb-1">
                          {t("commonProcedures")}
                        </h6>

                        {dept.operations.length ? (
                          <p className="text-sm text-gray-600 mb-2">
                            {dept.operations.join(", ")}
                          </p>
                        ) : (
                          <p className="text-sm text-gray-500 mb-2">
                            {language === "ar"
                              ? "لا توجد إجراءات/عمليات مسجلة لهذا القسم."
                              : "No procedures listed for this department."}
                          </p>
                        )}

                        <h6 className="font-semibold text-sm mb-1">
                          {t("medicalStaff")}
                        </h6>
                        <p className="text-sm text-gray-600">
                          {dept.staff ||
                            (language === "ar"
                              ? "لا يوجد وصف للطاقم."
                              : "No staff summary.")}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500 mb-6">
                {language === "ar"
                  ? "لا توجد أقسام متاحة لهذا المستشفى."
                  : "No departments available for this hospital."}
              </p>
            )}

            <h5 className="text-xl font-semibold text-gray-800 mb-3">
              {t("patientReviews")}
            </h5>
            {normalizedReviews.length ? (
              <div className="space-y-4">
                {normalizedReviews.map((review: any, i: number) => (
                  <div key={i} className="bg-gray-50 p-4 rounded-lg border">
                    <div className="flex justify-between items-center mb-1">
                      <p className="font-semibold text-gray-800">
                        {review.author ||
                          (language === "ar" ? "مريض" : "Patient")}
                      </p>
                      <StarRating rating={review.rating} />
                    </div>
                    <p className="text-sm text-gray-600 italic">
                      "{review.comment || "-"}"
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500">
                {language === "ar" ? "لا توجد تقييمات." : "No reviews."}
              </p>
            )}
          </div>
        </div>

        <div className="mt-12">
          <h5 className="text-2xl font-bold text-gray-800 mb-6 border-b-2 border-teal-300 pb-2">
            {t("specializedDoctors")}
          </h5>

          {normalizedDoctors.length ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {normalizedDoctors.map((doctor: any, index: number) => (
                <div
                  key={index}
                  className="bg-gray-50 p-4 rounded-lg border border-gray-200 hover:shadow-lg transition-shadow duration-300 flex flex-col"
                >
                  <p className="font-bold text-teal-700 text-lg">
                    {doctor.name || "-"}
                  </p>
                  <p className="text-gray-600 font-medium">
                    {doctor.specialty || "-"}
                  </p>
                  <p className="text-sm text-gray-500 mt-2 flex-grow">
                    {doctor.experience || "-"}
                  </p>

                  <div className="mt-4 border-t border-gray-200 pt-3 space-y-2 text-sm">
                    {doctor.email && (
                      <div className="flex items-center gap-2 text-gray-600">
                        <a
                          href={`mailto:${doctor.email}`}
                          className="hover:underline break-all"
                        >
                          ✉️ {doctor.email}
                        </a>
                      </div>
                    )}

                    {doctor.phone && (
                      <div className="flex items-center gap-2 text-gray-600">
                        <span
                          className={
                            language === "ar" ? "text-right" : "text-left"
                          }
                        >
                          📞 {doctor.phone}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500">
              {language === "ar" ? "لا يوجد أطباء." : "No doctors."}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

type ChatMsg = { role: "user" | "assistant"; content: string };

type ClassifyResponse = {
  action: "RECOMMEND" | "ASK";
  type: "medical" | "natural" | "unknown";
  specialtyKey: string | null;
  naturalKey: string | null;
  confidence: number;
  rationale: string;
  questions: Array<{ id: string; ar: string; en: string }>;
};
// fallbackالاتصال بالسيرفر ولو السيرفر فشل يرجع ال 
async function callServerClassify(
  text: string,
  language: "ar" | "en",
  history: ChatMsg[],
  maxQuestions: 2 | 3 = 3
): Promise<ClassifyResponse> {
  const resp = await fetch("http://127.0.0.1:8000/api/classify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, language, history, maxQuestions }),
  });

  const data = await resp.json().catch(() => null);

  if (!resp.ok || !data) {
    return {
      action: "ASK",
      type: "unknown",
      specialtyKey: null,
      naturalKey: null,
      confidence: 0.3,
      rationale: "Server unavailable. Need more details.",
      questions: [
        {
          id: "q1",
          ar: "شو نوع العلاج أو المشكلة الصحية المطلوبة؟",
          en: "What type of treatment or health issue do you need?",
        },
        {
          id: "q2",
          ar: "اكتب كلمة مفتاحية: (قلب/عيون/جلد/عظام/علاج طبيعي/تنفس...)",
          en: "Write a keyword: (heart/eyes/skin/bones/physio/respiratory...)",
        },
      ].slice(0, maxQuestions),
    };
  }

  return data as ClassifyResponse;
}

const RecommendationEngine: React.FC<{ setView: (v: View) => void }> = ({
  setView,
}) => {
  const { t, language } = useLocalization();
  const langKey: Lang = language === "ar" ? "ar" : "en";

  const [query, setQuery] = useState("");
  const [recommendation, setRecommendation] = useState<Recommendation | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [showNaturalSuggestion, setShowNaturalSuggestion] = useState(false);
  const [showDeadSeaButton, setShowDeadSeaButton] = useState(false);

  const [isAsking, setIsAsking] = useState(false);
  const [questions, setQuestions] = useState<
    Array<{ id: string; ar: string; en: string }>
  >([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [chatHistory, setChatHistory] = useState<ChatMsg[]>([]);
  const [askedCount, setAskedCount] = useState(0);

  const canSubmit = useMemo(
    () => query.trim().length >= 2 && !isLoading,
    [query, isLoading]
  );
// برجع كلشي للوضع الطبيعي قبل طلب جديد
  const resetAll = () => {
    setRecommendation(null);
    setError(null);
    setShowNaturalSuggestion(false);
    setShowDeadSeaButton(false);

    setIsAsking(false);
    setQuestions([]);
    setQuestionIndex(0);
    setAnswer("");
    setChatHistory([]);
    setAskedCount(0);
  };

  const startAskFlow = (
    qs: Array<{ id: string; ar: string; en: string }>,
    baseHistory: ChatMsg[]
  ) => {
    const cleanQs = (qs || []).filter((q) => q?.ar && q?.en).slice(0, 3);
    setIsAsking(true);
    setQuestions(cleanQs);
    setQuestionIndex(0);
    setAnswer("");
    setChatHistory(baseHistory);
    setAskedCount(0);
  };

  const runRecommendationByKey = async (
    specialtyKey: string,
    userText: string
  ) => {
    const result = await getMedicalRecommendation(
      specialtyKey,
      userText,
      langKey
    );
    setRecommendation(result);
  };
//تنظف النص 
// وواذا الموقع الطبيعي بدون سياق طبي بحول على طول لصفحه المواقع العلاجية
//اذا مع سياق طبي يعرضها ك اقتراح بدك صفحه المواقع العلاجية الطبيعية؟؟
//ابعث لسيرفر classify 
const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const q = query.trim();
    if (!q) return;

    setIsLoading(true);
    resetAll();
    setQuery(q);

    if (isNaturalSiteQuery(q) && !isMedicalContext(q)) {
      setIsLoading(false);
      setView(View.SITES);
      return;
    }

    try {
      const naturalMentioned = isNaturalSiteQuery(q);
      const medicalContext = isMedicalContext(q);

      if (naturalMentioned && medicalContext) setShowNaturalSuggestion(true);
      if (mentionedDeadSea(q)) setShowDeadSeaButton(true);

      const baseHistory: ChatMsg[] = [{ role: "user", content: q }];

      const cls = await callServerClassify(
        q,
        language === "ar" ? "ar" : "en",
        baseHistory,
        3
      );

      if (cls.type === "natural" && cls.naturalKey) {
        setIsLoading(false);
        setView(View.SITES);
        return;
      }

      if (cls.action === "ASK" || cls.type === "unknown" || !cls.specialtyKey) {
        startAskFlow(cls.questions, baseHistory);
        return;
      }

      await runRecommendationByKey(cls.specialtyKey, q);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "An unknown error occurred."
      );
    } finally {
      setIsLoading(false);
    }
  };
//تفاعل الاسئلة 
  const handleAnswerSubmit = async () => {
    const a = answer.trim();
    if (!a) return;

    if (askedCount >= 3) {
      setIsAsking(false);
      setQuestions([]);
      setQuestionIndex(0);
      setAnswer("");
      setError(
        language === "ar"
          ? "اكتب تفاصيل أكثر عن العلاج المطلوب."
          : "Please provide more details about the needed treatment."
      );
      return;
    }

    const currentQ = questions[questionIndex];
    const shownQ = language === "ar" ? currentQ?.ar : currentQ?.en;

    const newHistory: ChatMsg[] = [
      ...chatHistory,
      ...(shownQ ? [{ role: "assistant", content: shownQ }] : []),
      { role: "user", content: a },
    ];

    setChatHistory(newHistory);
    setAskedCount((x) => x + 1);
    setAnswer("");

    setIsLoading(true);
    setError(null);

    try {
      const cls = await callServerClassify(
        a,
        language === "ar" ? "ar" : "en",
        newHistory,
        3
      );

      if (cls.action === "ASK" || cls.type === "unknown" || !cls.specialtyKey) {
        if (cls.questions?.length) {
          setQuestions(cls.questions.slice(0, 3));
          setQuestionIndex(0);
        } else {
          if (questionIndex < questions.length - 1)
            setQuestionIndex(questionIndex + 1);
        }
        return;
      }

      if (cls.type === "natural" && cls.naturalKey) {
        setIsAsking(false);
        setIsLoading(false);
        setView(View.SITES);
        return;
      }

      const original = query.trim() || a;
      await runRecommendationByKey(cls.specialtyKey, original);

      setIsAsking(false);
      setQuestions([]);
      setQuestionIndex(0);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "An unknown error occurred."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const currentQuestionText =
    isAsking && questions.length
      ? language === "ar"
        ? questions[questionIndex]?.ar
        : questions[questionIndex]?.en
      : "";

  return (
    <div className="container mx-auto px-6 py-12">
      <div className="text-center mb-12">
        <h2 className="text-4xl font-bold text-gray-800 mb-2">
          {t("recommendationTitle")}
        </h2>
        <div className="w-24 h-1 bg-teal-500 mx-auto"></div>
      </div>

      <div className="max-w-3xl mx-auto bg-white p-8 rounded-lg shadow-xl">
        <form onSubmit={handleSubmit}>
          <label
            htmlFor="symptoms"
            className="block text-lg font-semibold text-gray-700 mb-2"
          >
            {t("recommendationPrompt")}
          </label>

          <textarea
            id="symptoms"
            rows={5}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full p-4 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-shadow duration-300"
            placeholder={t("recommendationPlaceholder")}
            disabled={isLoading}
          />

          <button
            type="submit"
            disabled={!canSubmit}
            className="mt-4 w-full bg-teal-500 text-white font-bold py-3 px-6 rounded-lg hover:bg-teal-600 disabled:bg-gray-400 disabled:cursor-not-allowed transition-all duration-300 flex items-center justify-center gap-2"
          >
            {isLoading && <LoadingSpinner />}
            {isLoading ? t("loading") : t("getRecommendationBtn")}
          </button>

          <p className="text-xs text-gray-500 mt-3">
            {language === "ar"
              ? "ملاحظة: إذا كُتب (البحر الميت / ماعين / عفرا...) بدون سياق طبي سيتم التحويل لصفحة المواقع العلاجية."
              : "Note: If you type (Dead Sea / Ma'in / Afra...) without medical context, you will be redirected to the Natural Sites page."}
          </p>
        </form>
      </div>

      {isAsking && (
        <div className="mt-6 max-w-3xl mx-auto bg-amber-50 border border-amber-200 text-amber-900 p-5 rounded-lg">
          <p className="font-bold mb-2">
            {language === "ar"
              ? "أسئلة قصيرة لتوضيح الطلب 👇"
              : "A couple of questions to clarify 👇"}
          </p>

          <div className="bg-white rounded-lg border p-4">
            <p className="font-semibold text-gray-800 mb-3">
              {currentQuestionText}
            </p>

            <textarea
              rows={3}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
              placeholder={
                language === "ar"
                  ? "اكتب الإجابة هنا..."
                  : "Type your answer here..."
              }
              disabled={isLoading}
            />

            <div className="flex items-center justify-between mt-3">
              <p className="text-xs text-gray-500">
                {language === "ar"
                  ? `سؤال ${Math.min(questionIndex + 1, 3)} من ${Math.min(
                      questions.length || 3,
                      3
                    )}`
                  : `Question ${Math.min(questionIndex + 1, 3)} of ${Math.min(
                      questions.length || 3,
                      3
                    )}`}
              </p>

              <button
                type="button"
                onClick={handleAnswerSubmit}
                disabled={isLoading || answer.trim().length < 1}
                className="bg-amber-600 text-white font-bold px-4 py-2 rounded-lg hover:bg-amber-700 disabled:bg-gray-400"
              >
                {isLoading
                  ? language === "ar"
                    ? "جارٍ المعالجة..."
                    : "Analyzing..."
                  : language === "ar"
                  ? "التالي"
                  : "Next"}
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setIsAsking(false);
              setQuestions([]);
              setQuestionIndex(0);
              setAnswer("");
              setError(
                language === "ar"
                  ? "اكتب جملة أوضح عن العلاج المطلوب."
                  : "Please write a clearer request about the treatment."
              );
            }}
            className="mt-3 text-sm underline text-amber-900/80 hover:text-amber-900"
          >
            {language === "ar" ? "تخطي الأسئلة" : "Skip questions"}
          </button>
        </div>
      )}

      {showNaturalSuggestion && (
        <div className="mt-6 max-w-3xl mx-auto bg-teal-50 border border-teal-200 text-teal-800 p-4 rounded-lg flex items-center justify-between gap-4">
          <div>
            <p className="font-semibold">
              {language === "ar"
                ? "تم ذكر موقع علاجي طبيعي مثل البحر الميت/ماعين."
                : "A natural therapy site was mentioned like the Dead Sea / Ma'in."}
            </p>
            <p className="text-sm opacity-90">
              {language === "ar"
                ? "يمكن فتح صفحة المواقع العلاجية لعرض التفاصيل."
                : "You can open the Natural Sites page for details."}
            </p>
          </div>

          <button
            onClick={() => setView(View.SITES)}
            className="shrink-0 bg-teal-600 text-white font-bold px-4 py-2 rounded-lg hover:bg-teal-700"
          >
            {language === "ar" ? "عرض المواقع العلاجية" : "View Natural Sites"}
          </button>
        </div>
      )}

      {error && (
        <div className="mt-8 text-center text-red-500 bg-red-100 p-4 rounded-lg max-w-3xl mx-auto">
          {error}
        </div>
      )}

      {recommendation && (
        <div className="mt-12 animate-fade-in-up max-w-6xl mx-auto">
          <h3 className="text-3xl font-bold text-center text-gray-800 mb-8">
            {t("recommendationResultTitle")}
          </h3>

          <div>
            {showDeadSeaButton && (
              <div className="mb-6 bg-blue-50 border border-blue-200 text-blue-900 p-4 rounded-lg flex items-center justify-between gap-4">
                <div>
                  <p className="font-semibold">
                    {language === "ar"
                      ? "تم ذكر البحر الميت 🌊 — يمكن فتح صفحة البحر الميت العلاجية."
                      : "The Dead Sea 🌊 was mentioned — you can open the Dead Sea therapy page."}
                  </p>
                  <p className="text-sm opacity-90">
                    {language === "ar"
                      ? "اضغط الزر لعرض التفاصيل والفوائد والمنتجعات."
                      : "Click the button to view details, benefits, and resorts."}
                  </p>
                </div>

                <button
                  onClick={() => setView(View.SITES)}
                  className="shrink-0 bg-blue-600 text-white font-bold px-4 py-2 rounded-lg hover:bg-blue-700"
                >
                  {language === "ar" ? "عرض البحر الميت" : "View Dead Sea"}
                </button>
              </div>
            )}

            <h4 className="text-2xl font-bold text-gray-800 mb-6 border-b-2 border-teal-300 pb-2">
              {t("recommendedHospitals")}
            </h4>

            {recommendation.hospitals.length === 0 ? (
              <p className="text-center text-gray-500">
                {language === "ar"
                  ? "لا توجد نتائج. جرّب كلمات مختلفة."
                  : "No results found. Try different keywords."}
              </p>
            ) : (
              recommendation.hospitals.map((hospital, index) => (
                <HospitalCard key={index} hospital={hospital} />
              ))
            )}

            {recommendation.hospitals.length > 0 && (
              <div className="mt-8">
                <h4 className="text-xl font-bold text-gray-800 mb-4">
                  {language === "ar"
                    ? "مواقع المستشفيات على الخريطة"
                    : "Hospitals on Map"}
                </h4>

                {(() => {
                  const hospitalsWithCoords = recommendation.hospitals.filter(
                    (h) =>
                      typeof (h as any)?.location?.lat === "number" &&
                      typeof (h as any)?.location?.lng === "number"
                  );

                  return hospitalsWithCoords.length > 0 ? (
                    <RecommendationMap hospitals={hospitalsWithCoords} />
                  ) : (
                    <p className="text-sm text-gray-500">
                      {language === "ar"
                        ? "لا توجد إحداثيات (lat/lng) للمستشفيات في قاعدة البيانات، لذلك الخريطة غير متاحة الآن."
                        : "No hospital coordinates (lat/lng) found in the database, so the map cannot be displayed right now."}
                    </p>
                  );
                })()}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default RecommendationEngine;
