// src/types.ts

export enum View {
  HOME = "home",
  RECOMMENDATION = "recommendation",
  SITES = "sites",
  INFO = "info",
  GUIDE = "guide",
}

export interface Doctor {
  name: string;
  specialty?: string;
  experience?: string;
  email?: string;
  phone?: string;
}

export interface PatientReview {
  author?: string;
  rating?: number;
  comment?: string;
}

export interface HospitalDepartment {
  name?: string;
  operations?: string[];
  staff_summary?: string;
}

export interface HospitalLocation {
  // ✅ for maps
  lat?: number;
  lng?: number;

  // ✅ optional extra info from Firestore
  city?: string;
  name?: string;
  nameAr?: string;
  nameEn?: string;
}

export interface Hospital {
  name: string;

  // ✅ map coordinates live here
  location?: HospitalLocation;

  // ✅ readable string for UI/search (optional)
  locationName?: string;

  reasoning?: string;
  overview?: string;
  features?: string[];
  doctors?: Doctor[];
  departments?: HospitalDepartment[];
  reviews?: PatientReview[];
}

export interface Recommendation {
  hospitals: Hospital[];
}

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface NaturalSite {
  id: string;
  images?: string[];

  // bilingual content
  overview?: { ar?: string; en?: string };

  location?: {
    nameAr?: string;
    nameEn?: string;
    lat?: number;
    lng?: number;
  };

  benefits?: any;
  info?: any;
}
