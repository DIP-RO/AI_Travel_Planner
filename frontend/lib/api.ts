import axios from "axios";
import type { TravelPackage } from "@/data/packages";

export type BookingInquiryPayload = {
  full_name: string;
  phone: string;
  email: string;
  destination: string;
  travel_date: string;
  travelers: number;
  return_date?: string;
  pickup_city?: string;
  transport_type?: string;
  hotel_category?: string;
  budget_range?: string;
  payment_method?: string;
  special_requests?: string;
  message?: string;
};

export type BookingInquiry = BookingInquiryPayload & {
  id: number;
};

export type RecommendationResponse = {
  reply: string;
  fallback: boolean;
  booking_intent: boolean;
  recommendations: TravelPackage[];
};

export type TripPlanDay = {
  day: number;
  title: string;
  activities: string[];
};

export type TripPlanResponse = {
  reply: string;
  package: TravelPackage | null;
  estimated_total: number;
  travelers: number;
  days: TripPlanDay[];
  booking_url: string | null;
};

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api",
  timeout: 10000
});

export async function getPackages() {
  const response = await api.get<TravelPackage[]>("/packages");
  return response.data;
}

export async function getPackage(packageId: number) {
  const response = await api.get<TravelPackage>(`/packages/${packageId}`);
  return response.data;
}

export async function createBookingInquiry(payload: BookingInquiryPayload) {
  const response = await api.post<BookingInquiry>("/bookings", payload);
  return response.data;
}

export async function getBookingInquiries() {
  const response = await api.get<BookingInquiry[]>("/bookings");
  return response.data;
}

export async function getRecommendations(message: string) {
  const response = await api.post<RecommendationResponse>("/recommendations", { message });
  return response.data;
}

export async function createTripPlan(prompt: string) {
  const response = await api.post<TripPlanResponse>("/recommendations/trip-plan", { prompt });
  return response.data;
}
