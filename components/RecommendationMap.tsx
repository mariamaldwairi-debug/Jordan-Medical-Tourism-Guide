import React, { useMemo } from "react";
//لعرض الخريطة التفاعليية 
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
// عشان النص داخل الخريطة
import { useLocalization } from "../hooks/useLocalization";
// نوع بيانات المستشفى الي بنستقبلها عشان اللوكيشن
type Hospital = {
  name?: string;
  location?: { city?: string; lat?: any; lng?: any };
  overview?: string;
};

// leafletحل مشكله ايقونات ال 
//مشكلة مشهوره في  ---> vite and react
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});
// تحويل الارقام بامان من الداتا بيز
function toNum(v: any): number | null {
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

export default function RecommendationMap({ hospitals }: { hospitals?: Hospital[] }) {
  const { language } = useLocalization();

  const list = Array.isArray(hospitals) ? hospitals : [];
// فلترة وتحضير بيانات الخريطة 
  const valid = useMemo(() => {
    return list
      .map((h) => {
        const lat = toNum(h.location?.lat);
        const lng = toNum(h.location?.lng);
        if (lat === null || lng === null) return null;
        return { ...h, _lat: lat, _lng: lng };
      })
      .filter(Boolean) as Array<Hospital & { _lat: number; _lng: number }>;
  }, [list]);

  const openMapText = language === "ar" ? "افتح على Google Maps" : "Open on Google Maps";
  const directionsText = language === "ar" ? "الاتجاهات" : "Directions";
// لو مافي احداثيات بدل شاشة فاضية رسالة واضحة للمستخدم
  if (valid.length === 0) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 p-4 rounded-lg">
        {language === "ar"
          ? "لا توجد مستشفيات بإحداثيات صحيحة (lat/lng) ضمن نتائج التوصية الحالية."
          : "No hospitals with valid coordinates (lat/lng) in the current recommendation results."}
      </div>
    );
  }

  const center: [number, number] = [valid[0]._lat, valid[0]._lng];
  const mapKey = `${center[0]}-${center[1]}-${valid.length}`;

  // IMPORTANT: If anything inside map throws, show a safe fallback instead of white screen منع الشاشة البيضاء 
  try {
    return (
      <div style={{ height: "520px", width: "100%", borderRadius: 12, overflow: "hidden" }}>
        {/* استخدمنا نسخة مجانية وما بتحتاج ---> api key */}
        <MapContainer key={mapKey} center={center} zoom={11} style={{ height: "100%", width: "100%" }}>
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution="&copy; OpenStreetMap contributors"
          />

          {valid.map((h, idx) => {
            const name = h.name || (language === "ar" ? "مستشفى" : "Hospital");
            const city = h.location?.city || "";

            const mapsUrl = `https://www.google.com/maps?q=${encodeURIComponent(name)}&ll=${h._lat},${h._lng}&z=16`;
            const dirUrl = `https://www.google.com/maps/dir/?api=1&destination=${h._lat},${h._lng}`;

            return (
              <Marker key={`${name}-${idx}`} position={[h._lat, h._lng]}>
                <Popup>
                  <div style={{ minWidth: 220 }}>
                    <div style={{ fontWeight: 800, marginBottom: 6 }}>{name}</div>
                    <div style={{ opacity: 0.85, marginBottom: 10 }}>📍 {city}</div>

                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noreferrer"
                        style={{
                          padding: "8px 10px",
                          borderRadius: 8,
                          background: "#0ea5a4",
                          color: "white",
                          textDecoration: "none",
                          fontWeight: 700,
                        }}
                      >
                        {openMapText}
                      </a>

                      <a
                        href={dirUrl}
                        target="_blank"
                        rel="noreferrer"
                        style={{
                          padding: "8px 10px",
                          borderRadius: 8,
                          background: "#111827",
                          color: "white",
                          textDecoration: "none",
                          fontWeight: 700,
                        }}
                      >
                        {directionsText}
                      </a>
                    </div>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
      </div>
    );
  } catch (e) {
    console.error("RecommendationMap crashed:", e);
    return (
      <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-lg">
        {language === "ar"
          ? "صار خطأ أثناء عرض الخريطة. تم إخفاء الخريطة لتجنب الشاشة البيضاء."
          : "An error occurred while rendering the map. The map was hidden to avoid a white screen."}
      </div>
    );
  }
}
