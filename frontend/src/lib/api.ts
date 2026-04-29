
export interface HelloResponse {
  message: string;
  timestamp: string;
}

export interface ModelListResponse {
  models: string[];
  count: number;
}

export interface PredictionResponse {
  success: boolean;
  model: string;
  predicted_class: string;
  confidence: number;
  probabilities: Record<string, number>;
  timestamp: string;
}

const API_BASE = import.meta.env.VITE_API_BASE ?? "http://localhost:5000";

// Fetch hello data from the Flask backend. Uses Vite dev proxy by default.
export async function fetchHello(): Promise<HelloResponse> {
  const response = await fetch(`${API_BASE}/api/hello`);

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  return response.json();
}

// Get list of available models
export async function fetchModels(): Promise<ModelListResponse> {
  const response = await fetch(`${API_BASE}/api/models`);

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  return response.json();
}

// Make prediction with specified model (requires authentication)
export async function makePrediction(
  image: File,
  model: string = "custom"
): Promise<PredictionResponse> {
  const formData = new FormData();
  formData.append("image", image);
  formData.append("model", model);

  const response = await fetch(`${API_BASE}/api/predict`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || `Request failed with status ${response.status}`);
  }

  return response.json();
}

