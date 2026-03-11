import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI from "openai";
//اعدادات السيرفر
// 1)dotenv-----> env. يقرأ 
//2) cros----> يسمح للواجهة التواصل مع السيرفر 
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());
//السيرفر هو الي رح يتعامل مع ---> openAI
const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// نفس keys اللي عندك في Firestore
const SPECIALTIES = [
  "cancer",
  "cardiovascular",
  "dermatology",
  "infertility",
  "obesityAndCosmetic",
  "ophthalmology",
  "orthopedics",
  "physicaltherapy",
  "respiratory",
];

// نفس natural keys اللي عندك
const NATURAL = ["dead-sea", "maain", "afra", "himma", "wadi-rum"];

/* =====================================
   ✅ KEYWORD FALLBACK (Emergency mode)
   - Used ONLY when OpenAI fails/quota/timeout
   - Must NOT break UI and must look normal
===================================== */
const KEYWORD_MAP = {
  cancer: [
    "سرطان",
    "cancer",
    "oncology",
    "ورم",
    "tumor",
    "mass",
    "malignant",
    "علاج مناعي",
    "علاج كيماوي",
    "علاج اشعاعي",
    "اشعة",
    "كيماوي",
  ],
  cardiovascular: [
    "قلب",
    "شرايين",
    "صدر",
    "ضغط",
    "ضغط الدم",
    "قسطرة",
    "جلطة",
    "ذبحة",
    "ذبحة صدرية",
    "chest pain",
    "heart",
    "cardio",
    "cardiology",
    "chest",
  ],
  dermatology: [
    "جلدية",
    "جلد",
    "حب شباب",
    "بهاق",
    "اكزيما",
    "صدفية",
    "rash",
    "acne",
    "eczema",
    "skin",
    "dermatology",
  ],
  infertility: [
    "عقم",
    "خصوبة",
    "ivf",
    "fertility",
    "infertility",
    "حقن مجهري",
    "اطفال انابيب",
    "تكيس",
    "تكيس مبايض",
    "تأخر حمل",
    "iui",
    "pcos",
  ],
  obesityAndCosmetic: [
    "سمنة",
    "تكميم",
    "تحويل مسار",
    "بالون معدة",
    "جراحة سمنة",
    "نحت جسم",
    "تجميل",
    "عملية تجميل",
    "liposuction",
    "obesity",
    "bariatric",
    "cosmetic",
  ],
  ophthalmology: [
    "عيون",
    "نظر",
    "eye",
    "مياه بيضاء",
    "قصر نظر",
    "حول",
    "فحص نظر",
    "ليزك ",
    "ophthalmology",
    "vision",
    "شبكية",
    "قرنية",
  ],
  orthopedics: [
    "عظام",
    "مفاصل",
    "مفصل",
    "استبدال مفصل",
    "تبديل مفصل",
    "غضروف",
    "غضاريف",
    "عمود فقري",
    "ظهر",
    "كسور",
    "كسر",
    "ركبة",
    "ركبه",
    "hip",
    "knee",
    "fracture",
    "orthopedic",
    "bones",
    "joint replacement",
  ],
  physicaltherapy: [
    "علاج طبيعي",
    "فيزيو",
    "physio",
    "physical therapy",
    "rehab",
    "تأهيل",
    "تقوية عضلات",
    "علاج وظيفي",
    "اصابات رياضية",
    "الام ظهر",
    "knee pain",
    "جلسات",
  ],
  respiratory: [
    "تنفس",
    "ربو",
    "انسداد رئوي",
    "التهاب رئة",
    "تنظير قصبات",
    "copd",
    "shortness of breath",
    "fibrosis",
    "lungs",
    "respiratory",
    "asthma",
    "ضيق نفس",
    "سعال مزمن",
  ],
};

const NATURAL_KEYWORDS = {
  "dead-sea": [
    "البحر الميت",
    "dead sea",
    "deadsea",
    "طين البحر الميت",
    "ملح البحر الميت",
    "علاج طبيعي للاكزيما",
    "علاج طبيعي للصدفيه",
    "علاج في المواقع الطبيعية",
  ],
  maain: [
    "ماعين",
    "ma'in",
    "main hot springs",
    "ma'in hot springs",
    "حمامات ماعين",
    "شلالات ماعين",
    "مياه كبريتيه",
    "علاج بالمياه الكبريتيه",
    "موقع طبيعي",
  ],
  afra: ["عفرا", "afra", "حمامات عفرا", "afra hot springs"],
  himma: ["الحمة", "الحمّة", "الحمه", "himma", "al himma", "حمامات الحمة"],
  "wadi-rum": [
    "وادي رم",
    "wadi rum",
    "طبيعة هادئة للاسترخاء",
    "رمال مفيدة للبشرة",
    "هروب من ضجيج المدينة",
  ],
};

function normalizeText(input = "") {
  return String(input)
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, "") // تشكيل
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokenize(normalized = "") {
  if (!normalized) return [];
  return normalized.split(" ").filter(Boolean);
}

/**
 * Keyword fallback matching rules:
 * - Multi-word keywords: use includes (strong)
 * - Single-word keywords: use token match (strong) then includes (weak for long words)
 * هذه الدالة ترجع اوبجيكت جاهز زي تبع الذكاء الاصطناعي
 */
function keywordFallback(text = "") {
  const q = normalizeText(text);
  const tokens = new Set(tokenize(q));

  // Natural first
  //ندور اولا قبل الطبي في المواقع الطبيعية لانه لو قصده اشي منهم مش لازم يترخبط مع الطبي
  for (const [k, words] of Object.entries(NATURAL_KEYWORDS)) {
    for (const w of words) {
      const kw = normalizeText(w);
      if (!kw) continue;

      if (kw.includes(" ")) {
        if (q.includes(kw)) {
          return {
            action: "RECOMMEND",
            type: "natural",
            specialtyKey: null,
            naturalKey: NATURAL.includes(k) ? k : null,
            confidence: 0.65,
            rationale: "Matched by keywords",
            questions: [],
          };
        }
      } else {
        if (tokens.has(kw) || (kw.length >= 5 && q.includes(kw))) {
          return {
            action: "RECOMMEND",
            type: "natural",
            specialtyKey: null,
            naturalKey: NATURAL.includes(k) ? k : null,
            confidence: 0.6,
            rationale: "Matched by keywords",
            questions: [],
          };
        }
      }
    }
  }

  // Medical
  // ندور في التخصصات الطبية
  for (const [k, words] of Object.entries(KEYWORD_MAP)) {
    for (const w of words) {
      const kw = normalizeText(w);
      if (!kw) continue;

      if (kw.includes(" ")) {
        if (q.includes(kw)) {
          return {
            action: "RECOMMEND",
            type: "medical",
            specialtyKey: SPECIALTIES.includes(k) ? k : null,
            naturalKey: null,
            confidence: 0.62,
            rationale: "Matched by keywords",
            questions: [],
          };
        }
      } else {
        if (tokens.has(kw)) {
          return {
            action: "RECOMMEND",
            type: "medical",
            specialtyKey: SPECIALTIES.includes(k) ? k : null,
            naturalKey: null,
            confidence: 0.6,
            rationale: "Matched by keywords",
            questions: [],
          };
        }

        // weak fallback: for long english words etc.
        if (kw.length >= 6 && q.includes(kw)) {
          return {
            action: "RECOMMEND",
            type: "medical",
            specialtyKey: SPECIALTIES.includes(k) ? k : null,
            naturalKey: null,
            confidence: 0.55,
            rationale: "Matched by keywords",
            questions: [],
          };
        }
      }
    }
  }

  return null;
}
//نتاكد اذا السيرفرشغال 
app.get("/", (req, res) => {
  res.send("Server is running ✅ (OpenAI first + Keyword fallback)");
});
//Endpoint:POST//api//classify
// حماية من اي طاب غلط 
app.post("/api/classify", async (req, res) => {
  const { text, language, history, maxQuestions } = req.body || {};

  if (!text || typeof text !== "string") {
    return res.status(400).json({ error: "Missing 'text' string" });
  }
//تحديد اللغة وعدد الاسئلة
  const lang = language === "ar" ? "ar" : "en";
  const maxQ = maxQuestions === 2 ? 2 : 3;

  // JSON Schema output (Strict)
  //  بفس الشكل وهذا بقلل الاخطاءJSONالنموذج لازم يرجع 
  const schema = {
    name: "triage_schema",
    strict: true,
    schema: {
      type: "object",
      additionalProperties: false,
      properties: {
        action: { type: "string", enum: ["RECOMMEND", "ASK"] },
        type: { type: "string", enum: ["medical", "natural", "unknown"] },
        specialtyKey: { type: ["string", "null"] },
        naturalKey: { type: ["string", "null"] },
        confidence: { type: "number" },
        rationale: { type: "string" },
        questions: {
          type: "array",
          maxItems: 3,
          items: {
            type: "object",
            additionalProperties: false,
            properties: {
              id: { type: "string" },
              ar: { type: "string" },
              en: { type: "string" },
            },
            required: ["id", "ar", "en"],
          },
        },
      },
      required: [
        "action",
        "type",
        "specialtyKey",
        "naturalKey",
        "confidence",
        "rationale",
        "questions",
      ],
    },
  };
//قواعد التنظيف 
  const system = `
You are a triage assistant for a Jordan Medical Tourism Recommendation app.
You must decide:

1) If you clearly understand the user's need => action="RECOMMEND"
   - type must be "medical" or "natural"
   - Fill specialtyKey OR naturalKey (not both)
2) If the request is unclear or missing key info => action="ASK"
   - type must be "unknown"
   - Provide 2-3 short follow-up questions (Arabic + English)
   - Do NOT recommend yet.

Allowed medical specialties:
${SPECIALTIES.join(", ")}

Allowed natural keys:
${NATURAL.join(", ")}

Important rules:
- No medical diagnosis. Only guide to the most relevant department/category.
- If user talks about symptoms but unclear => ASK.
- Keep questions short and direct.
- Return JSON ONLY matching the schema.
`.trim();

  const messages = [
    { role: "system", content: system },
    ...(Array.isArray(history) ? history : []),
    {
      role: "user",
      content: `UserLang=${lang}\nUserText="${text}"\nMaxQuestions=${maxQ}`,
    },
  ];

  // ✅ AI FIRST (as you requested)
  try {
    const resp = await client.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0,
      messages,
      response_format: { type: "json_schema", json_schema: schema },
    });

    const data = JSON.parse(resp.choices[0].message.content || "{}");

    // تنظيف/تحقق بسيط من keys
    const okSpecialty = SPECIALTIES.includes(data.specialtyKey)
      ? data.specialtyKey
      : null;
    const okNatural = NATURAL.includes(data.naturalKey)
      ? data.naturalKey
      : null;

    // لو action=RECOMMEND لازم يكون عندنا نوع واضح
    // منطق الاستجابة 
    if (data.action === "RECOMMEND") {
      if (data.type === "medical" && okSpecialty) {
        return res.json({
          ...data,
          specialtyKey: okSpecialty,
          naturalKey: null,
          questions: [],
        });
      }
      if (data.type === "natural" && okNatural) {
        return res.json({
          ...data,
          specialtyKey: null,
          naturalKey: okNatural,
          questions: [],
        });
      }

      // لو خرج غلط → اسأل بدل ما نخرب
      return res.json({
        action: "ASK",
        type: "unknown",
        specialtyKey: null,
        naturalKey: null,
        confidence: 0.35,
        rationale: "Need more details to recommend.",
        questions:
          Array.isArray(data.questions) && data.questions.length
            ? data.questions.slice(0, maxQ)
            : [
                {
                  id: "q1",
                  ar: "شو نوع العلاج أو المشكلة الصحية اللي بدك إياها؟",
                  en: "What type of treatment or health issue do you need?",
                },
                {
                  id: "q2",
                  ar: "وين مكان الألم/المشكلة؟ (مثلاً صدر/عيون/جلد/مفاصل)",
                  en: "Where is the issue located? (e.g., chest/eyes/skin/joints)",
                },
              ].slice(0, maxQ),
      });
    }

    // action=ASK
    return res.json({
      action: "ASK",
      type: "unknown",
      specialtyKey: null,
      naturalKey: null,
      confidence: typeof data.confidence === "number" ? data.confidence : 0.45,
      rationale: data.rationale || "Need more details to recommend.",
      questions: (data.questions || []).slice(0, maxQ),
    });
  } catch (err) {
    //ما بتحكي للمستخدم انه الذكاء فشل بتروح مباشرة على الكيوردز
    // IMPORTANT: Do NOT show user that AI failed
    // Just silently switch to keywords
    console.error(
      "OpenAI failed -> switching to keyword fallback:",
      err?.status || err?.code || err?.message
    );

    const fb = keywordFallback(text);
    if (fb) return res.json(fb);

    // If no keyword match, still return normal ASK (no mention of quota)
    return res.json({
      action: "ASK",
      type: "unknown",
      specialtyKey: null,
      naturalKey: null,
      confidence: 0.3,
      rationale: "Need more details to recommend.",
      questions: [
        {
          id: "q1",
          ar: "شو نوع العلاج أو المشكلة الصحية اللي بدك إياها؟",
          en: "What type of treatment or health issue do you need?",
        },
        {
          id: "q2",
          ar: "اذكري كلمة مفتاحية: (قلب/عيون/جلد/عظام/علاج طبيعي/تنفس...)",
          en: "Give a keyword: (heart/eyes/skin/bones/physio/respiratory...)",
        },
      ].slice(0, maxQ),
    });
  }
});
//تشغيل السيرفر 
const PORT = process.env.PORT || 8000;
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
