// services/naturalSitesService.ts
// doc ---->document لمسار ال  reference يبني 
//getDoc ---->   مرة واحدةdocument يقرأ 
import { doc, getDoc } from "firebase/firestore";
import { db } from "./firebase";
import type { NaturalSite } from "../types";
//تعريف الدالة 
export const getNaturalSites = async (): Promise<NaturalSite[]> => {
  try {
    // doc واحد اسمه "sites" داخل collection "healing_Sites"
    const ref = doc(db, "healing_Sites", "sites");
    const snap = await getDoc(ref);

    if (!snap.exists()) return [];

    const data = snap.data() as any;

    // يدعم أكثر من شكل محتمل للحقل اللي يحتوي array
    const arr = Array.isArray(data?.data)
      ? data.data
      : Array.isArray(data?.sites)
      ? data.sites
      : [];

    if (!Array.isArray(arr)) return [];

    return arr.map((x: any, i: number) => {
      const images = Array.isArray(x?.images) ? x.images : [];

      return {
        id: x?.id ? String(x.id) : String(i),
        ...x,
        images, // نضمن إنها array
      } as NaturalSite;
    });
  } catch (e) {
    // لو صار error (permissions / network) ما نخلي التطبيق ينهار
    console.error("getNaturalSites error:", e);
    return [];
  }
};
