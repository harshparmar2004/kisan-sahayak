export interface WeatherForecast {
  rainfall_mm: string;
  temperature: string;
  humidity: string;
  wind_speed: string;
}

export interface MarketPrices {
  crop: string;
  mandi_price_today: string;
  district_average: string;
}

export interface FarmerInput {
  farmer_name: string;
  location: string;
  language: string;
  crop: string;
  sowing_date: string;
  soil_type: string;
  field_area: string;
  weather_forecast: WeatherForecast;
  market_prices: MarketPrices;
  image?: File | null;
}

export interface AdvisoryResponse {
  quick_advisory: string;
  growth_stage: string;
  irrigation: string;
  fertilizer: string;
  pest_and_disease: string;
  weather_alert: string;
  market_advice: string;
  summary: string[];
}

export interface SavedAdvisory extends AdvisoryResponse {
  id: string;
  timestamp: number;
  farmer_name: string;
  crop: string;
  location: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export const SOIL_TYPES = [
  "Alluvial Soil (Two-Mati)",
  "Black Soil (Regur)",
  "Red Soil",
  "Laterite Soil",
  "Sandy Soil",
  "Clayey Soil"
];

export const LANGUAGES = [
  "Hindi",
  "English",
  "Punjabi",
  "Marathi",
  "Bengali",
  "Tamil",
  "Telugu",
  "Gujarati"
];