// src/services/recommendationService.ts
import { doc, getDoc } from "firebase/firestore";
import { db } from "./firebase";
import type {
  Hospital,
  Recommendation,
  Doctor,
  PatientReview,
  HospitalDepartment,
  HospitalLocation,
} from "../types";

type Lang = "ar" | "en";

/* -----------------------------
   Helpers: pick text safely (string or {ar,en})
   لاختيار النص بامان  لانه في كثير حقول في الداتا بيز
----------------------------- */
function pickText(value: any, lang: Lang): string {
  if (!value) return "";
  if (typeof value === "string") return value;
  if (typeof value === "object") {
    const v = value?.[lang] ?? value?.en ?? value?.ar ?? "";
    return typeof v === "string" ? v : "";
  }
  return "";
}
//مناسب للعرض string  يرجع اسم الموقع ك 
function pickLocationName(value: any, lang: Lang): string {
  if (!value) return "";
  if (typeof value === "string") return value;

  if (typeof value === "object") {
    const v =
      lang === "ar"
        ? value?.nameAr ?? value?.ar ?? value?.name ?? value?.city ?? ""
        : value?.nameEn ?? value?.en ?? value?.name ?? value?.city ?? "";
    return typeof v === "string" ? v : "";
  }
  return "";
}
//name+city+lng+lat بيرجع 
function pickLocationObject(value: any): HospitalLocation | undefined {
  if (!value || typeof value !== "object") return undefined;

  const lat =
    typeof value?.lat === "number"
      ? value.lat
      : typeof value?.latitude === "number"
      ? value.latitude
      : undefined;

  const lng =
    typeof value?.lng === "number"
      ? value.lng
      : typeof value?.longitude === "number"
      ? value.longitude
      : undefined;

  const out: HospitalLocation = {};

  if (typeof lat === "number") out.lat = lat;
  if (typeof lng === "number") out.lng = lng;

  if (typeof value?.city === "string") out.city = value.city;
  if (typeof value?.name === "string") out.name = value.name;
  if (typeof value?.nameAr === "string") out.nameAr = value.nameAr;
  if (typeof value?.nameEn === "string") out.nameEn = value.nameEn;

  const hasAny =
    typeof out.lat === "number" ||
    typeof out.lng === "number" ||
    typeof out.city === "string" ||
    typeof out.name === "string" ||
    typeof out.nameAr === "string" ||
    typeof out.nameEn === "string";

  return hasAny ? out : undefined;
}

/* -----------------------------
   Text normalization
   مهم لترتيب النتائج يحذف الرموز ويشيل المسافات 
   الهدف منه لو المستخدم كتب كلمات نفس المعنى بس حرف بختلف يفهم انهم نفس الكلمه
----------------------------- */
function normalizeArabic(input: string): string {
  if (!input) return "";
  return input
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, "") // tashkeel
    .replace(/[أإآا]/g, "ا")
    .replace(/[يى]/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/ـ/g, "")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}
// lowercase +ازالة الرموز +توحيد المسافات 
function normalizeEnglish(input: string): string {
  if (!input) return "";
  return input
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeText(input: string, lang: Lang): string {
  return lang === "ar" ? normalizeArabic(input) : normalizeEnglish(input);
}

function tokenize(input: string): string[] {
  if (!input) return [];
  return input
    .split(" ")
    .map((s) => s.trim())
    .filter(Boolean);
}

/* -----------------------------
   Safe mappers تحويل البيانات من الداتا بيز لشكل موحد 
   وهاي تمنع الواجهات انها تنهار
----------------------------- */
function mapReviews(raw: any): PatientReview[] {
  const arr = Array.isArray(raw) ? raw : [];
  return arr.map((r: any) => ({
    author: r?.author ?? r?.name ?? "",
    rating: typeof r?.rating === "number" ? r.rating : undefined,
    comment: r?.comment ?? r?.text ?? "",
  }));
}
// بدعم اسماء مختلفه 
function mapDepartments(raw: any): HospitalDepartment[] {
  const arr = Array.isArray(raw) ? raw : [];
  return arr.map((d: any) => ({
    name: d?.name ?? "",
    operations: Array.isArray(d?.operations)
      ? d.operations
      : Array.isArray(d?.commonProcedures)
      ? d.commonProcedures
      : Array.isArray(d?.procedures)
      ? d.procedures
      : Array.isArray(d?.services)
      ? d.services
      : [],
    staff_summary: d?.staff_summary ?? d?.medicalStaff ?? d?.staffSummary ?? "",
  }));
}
//يوحد ---->doctorname+specialty+experience
function mapDoctors(raw: any): Doctor[] {
  const arr = Array.isArray(raw) ? raw : [];
  return arr.map((docc: any) => ({
    name: docc?.name ?? docc?.doctorName ?? "",
    specialty: docc?.specialty ?? docc?.field ?? "",
    experience: docc?.experience ?? docc?.bio ?? "",
    email: docc?.email ?? docc?.mail ?? "",
    phone: docc?.phone ?? docc?.mobile ?? "",
  }));
}
// normalization for hospital
function mapHospital(raw: any, lang: Lang): Hospital {
  const features = Array.isArray(raw?.features)
    ? raw.features
    : Array.isArray(raw?.keyFeatures)
    ? raw.keyFeatures
    : Array.isArray(raw?.highlights)
    ? raw.highlights
    : [];

  const departments = Array.isArray(raw?.departments)
    ? mapDepartments(raw.departments)
    : Array.isArray(raw?.relatedDepartments)
    ? mapDepartments(raw.relatedDepartments)
    : [];

  const reviews = Array.isArray(raw?.reviews)
    ? mapReviews(raw.reviews)
    : Array.isArray(raw?.patientReviews)
    ? mapReviews(raw.patientReviews)
    : Array.isArray(raw?.feedback)
    ? mapReviews(raw.feedback)
    : [];

  const doctors = mapDoctors(
    raw?.doctors ?? raw?.specializedDoctors ?? raw?.doctorsList ?? raw?.medicalTeam
  );

  const locationObj = pickLocationObject(raw?.location);
  const locationName = pickLocationName(raw?.location, lang);

  return {
    name: pickText(raw?.name, lang) || raw?.name || "",
    location: locationObj,
    locationName,
    overview: pickText(raw?.overview, lang),
    reasoning: pickText(raw?.reasoning, lang) || pickText(raw?.whyRecommended, lang),
    features,
    doctors,
    departments,
    reviews,
  };
}

/* -----------------------------
   Scoring (rank hospitals inside specialty)
   كيف ترتيب المستشفيات 
   كل ما المستشفى يحتوي على كلمات وتفاصيل قريبة من كلام المستخدم يطلع اعلى النتائج
----------------------------- */
function scoreMatch(queryNorm: string, haystackNorm: string): number {
  if (!queryNorm || !haystackNorm) return 0;

  let score = 0;

  // exact phrase
  if (haystackNorm.includes(queryNorm)) score += 40;

  // token hits
  const qTokens = tokenize(queryNorm);
  for (const t of qTokens) {
    if (!t || t.length <= 2) continue;
    if (haystackNorm.includes(t)) score += 10;
  }

  // coverage bonus
  const covered = qTokens.filter((t) => haystackNorm.includes(t)).length;
  if (qTokens.length && covered >= Math.max(2, Math.floor(qTokens.length * 0.6))) {
    score += 12;
  }

  return score;
}

function buildHospitalHaystack(h: Hospital): string {
  const parts: string[] = [];
  parts.push(h.name || "");
  parts.push(h.locationName || "");
  parts.push(h.overview || "");
  parts.push(h.reasoning || "");

  (h.features || []).forEach((f) => parts.push(f || ""));
  (h.departments || []).forEach((d) => {
    parts.push(d?.name || "");
    (d?.operations || []).forEach((op) => parts.push(op || ""));
    parts.push(d?.staff_summary || "");
  });

  (h.doctors || []).forEach((docc) => {
    parts.push(docc?.name || "");
    parts.push(docc?.specialty || "");
    parts.push(docc?.experience || "");
  });

  (h.reviews || []).forEach((r) => {
    parts.push(r?.author || "");
    parts.push(r?.comment || "");
  });

  return parts.join(" ");
}

/* -----------------------------
   Firestore loader (by specialtyKey)
   حسب التخصص بنجيب البيانات من الداتا بيز
----------------------------- */
async function loadMedicalDocBySpecialty(specialtyKey: string, lang: Lang): Promise<any | null> {
  const col = lang === "ar" ? "medical_ar" : "medical_en";

  // Candidates because you sometimes have physicalTherapy vs physicaltherapy
  const candidates = Array.from(
    new Set([
      specialtyKey,
      specialtyKey.toLowerCase(),
      specialtyKey.replace(/\s+/g, ""),
      specialtyKey.replace(/\s+/g, "").toLowerCase(),
      specialtyKey === "physicaltherapy" ? "physicalTherapy" : specialtyKey,
      specialtyKey === "physicalTherapy" ? "physicaltherapy" : specialtyKey,
    ])
  );

  for (const id of candidates) {
    try {
      const ref = doc(db, col, id);
      const snap = await getDoc(ref);
      if (snap.exists()) return snap.data();
    } catch {
      // ignore and try next id
    }
  }
  return null;
}

/* -----------------------------
   MAIN
    accepts specialtyKey + userText
   الدالة الأساسية 
----------------------------- */
export async function getMedicalRecommendation(
  specialtyKey: string,
  userText: string,
  language: Lang
): Promise<Recommendation> {
  const lang: Lang = language === "ar" ? "ar" : "en";

  const key = (specialtyKey || "").trim();
  if (!key) return { hospitals: [] };

  // 1) Load hospitals list for that specialtyKey
  const medicalDoc = await loadMedicalDocBySpecialty(key, lang);
  const rawHospitals = Array.isArray(medicalDoc?.hospitals) ? medicalDoc.hospitals : [];
  const mappedHospitals: Hospital[] = rawHospitals.map((h: any) => mapHospital(h, lang));

  // 2) Rank hospitals using USER TEXT (not just the key)
  const queryNorm = normalizeText(userText || key, lang);

  const ranked = mappedHospitals
    .map((h) => {
      const hay = normalizeText(buildHospitalHaystack(h), lang);
      const s = scoreMatch(queryNorm, hay);
      return { h, s };
    })
    .sort((a, b) => b.s - a.s)
    .map(({ h }) => h);

  return { hospitals: ranked };
}
