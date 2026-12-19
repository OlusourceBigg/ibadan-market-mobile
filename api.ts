// Production Cloud Backend on Render
export const API_BASE_URL = "https://oja-ibadan-backend.onrender.com/api";

// HappyHour Logistics Package Identifier & Scheme
export const HAPPYHOUR_PACKAGE_ID = "com.happyhour.logistics";
export const HAPPYHOUR_DEEP_LINK_SCHEME = "happyhour://dispatch";

export interface StallData {
  shopName: string;
  market: string;
  stallIdentifier: string;
  landmark: string;
  whatsappPhone: string;
  nin: string;
  coordinates: {
    latitude: number;
    longitude: number;
  };
  stallPhotoUrl?: string;
  allocationDocUrl?: string;
}

export interface ProductData {
  stallId: string;
  title: string;
  category: string;
  price: number;
  isNegotiable: boolean;
  stock: number;
  parcelSize: string;
  imageUrls?: string[];
  videoReelUrl?: string;
}

export interface HappyHourDispatchPayload {
  stallId: string;
  productId?: string;
  itemTitle?: string;
  itemPrice?: number;
  pickupDetails: {
    shopName: string;
    marketHub: string;
    stallAddress: string;
    landmark: string;
    phone: string;
    latitude: number;
    longitude: number;
  };
  dropoffDetails: {
    address: string;
    recipientPhone: string;
    latitude?: number;
    longitude?: number;
  };
  parcelTier: "small" | "medium" | "heavy";
}

export const registerStall = async (data: StallData) => {
  const response = await fetch(`${API_BASE_URL}/stalls/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    throw new Error(errorBody.error || "Failed to register stall");
  }
  return response.json();
};

export const createProduct = async (data: ProductData) => {
  const response = await fetch(`${API_BASE_URL}/products/add`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    throw new Error(errorBody.error || "Failed to add product");
  }
  return response.json();
};

export const fetchProducts = async (market?: string, category?: string) => {
  let url = `${API_BASE_URL}/products?`;
  if (market) url += `market=${encodeURIComponent(market)}&`;
  if (category) url += `category=${encodeURIComponent(category)}`;
  const response = await fetch(url);
  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    throw new Error(errorBody.error || "Failed to fetch products");
  }
  return response.json();
};

// Transmit order directly to HappyHour Logistics dispatch queue
export const sendOrderToHappyHour = async (payload: HappyHourDispatchPayload) => {
  const response = await fetch(`${API_BASE_URL}/dispatch/request`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    throw new Error(errorBody.error || "Failed to transmit dispatch to HappyHour Logistics.");
  }
  return response.json();
};