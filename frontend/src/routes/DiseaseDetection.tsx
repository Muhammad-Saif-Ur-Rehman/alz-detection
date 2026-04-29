import { useState } from "react";
import { useNavigate } from "react-router-dom";

interface PredictionResult {
  success: boolean;
  model: string;
  predicted_class: string;
  confidence: number;
  probabilities: {
    [key: string]: number;
  };
  timestamp: string;
}

export default function DiseaseDetection() {
  const navigate = useNavigate();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [error, setError] = useState("");

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith("image/")) {
        setError("Please select a valid image file");
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setError("File size must be less than 5MB");
        return;
      }

      setSelectedFile(file);
      setError("");
      setResult(null);

      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedFile) {
      setError("Please select an image first");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("image", selectedFile);

      const response = await fetch("http://localhost:5000/api/predict", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        setResult(data);
      } else {
        setError(data.error || "Prediction failed");
      }
    } catch (err) {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setResult(null);
    setError("");
  };

  const getSeverityColor = (className: string) => {
    switch (className) {
      case "Non-Demented":
        return "#22C55E";
      case "Very Mild Demented":
        return "#F59E0B";
      case "Mild Demented":
        return "#EF4444";
      case "Moderate Demented":
        return "#DC2626";
      default:
        return "#857a6d";
    }
  };

  const getSeverityDescription = (className: string) => {
    switch (className) {
      case "Non-Demented":
        return "No signs of dementia detected. Brain scan appears normal.";
      case "Very Mild Demented":
        return "Very mild cognitive decline detected. Early intervention recommended.";
      case "Mild Demented":
        return "Mild dementia detected. Consultation with a specialist is advised.";
      case "Moderate Demented":
        return "Moderate dementia detected. Medical attention is strongly recommended.";
      default:
        return "";
    }
  };

  return (
    <div
      className="min-h-screen p-4"
      style={{ backgroundColor: "#F9F7F2", fontFamily: "'Spline Sans', sans-serif" }}
    >
      {/* Header */}
      <div className="max-w-6xl mx-auto py-6">
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-2 text-sm font-medium mb-6 transition-colors"
          style={{ color: "#5A4A3A" }}
        >
          <span className="material-symbols-outlined">arrow_back</span>
          Back to Home
        </button>

        <div className="text-center mb-8">
          <h1
            className="text-4xl font-bold mb-2"
            style={{
              background: "linear-gradient(135deg, #C59D5F, #D4AF37)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            Alzheimer's Disease Detection
          </h1>
          <p className="text-base" style={{ color: "#857a6d" }}>
            Upload a brain MRI scan to analyze for signs of dementia
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto">
        <div className="grid md:grid-cols-2 gap-6">
          {/* Upload Section */}
          <div
            className="rounded-3xl p-6 shadow-lg"
            style={{ backgroundColor: "white" }}
          >
            <h2
              className="text-xl font-bold mb-4"
              style={{ color: "#5A4A3A" }}
            >
              Upload Brain Scan
            </h2>

            <form onSubmit={handleSubmit}>
              <div
                className="border-2 border-dashed rounded-2xl p-8 text-center mb-4 transition-colors cursor-pointer hover:border-opacity-60"
                style={{ borderColor: "rgba(197, 157, 95, 0.3)" }}
                onClick={() => document.getElementById("file-input")?.click()}
              >
                {previewUrl ? (
                  <div className="space-y-4">
                    <img
                      src={previewUrl}
                      alt="Preview"
                      className="max-h-64 mx-auto rounded-lg"
                    />
                    <p className="text-sm font-medium" style={{ color: "#5A4A3A" }}>
                      {selectedFile?.name}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex justify-center">
                      <div
                        className="rounded-full p-4"
                        style={{ backgroundColor: "rgba(197, 157, 95, 0.1)" }}
                      >
                        <span
                          className="material-symbols-outlined text-5xl"
                          style={{ color: "#C59D5F" }}
                        >
                          cloud_upload
                        </span>
                      </div>
                    </div>
                    <div>
                      <p className="text-base font-semibold mb-1" style={{ color: "#5A4A3A" }}>
                        Click to upload or drag and drop
                      </p>
                      <p className="text-sm" style={{ color: "#857a6d" }}>
                        PNG, JPG, JPEG (max. 5MB)
                      </p>
                    </div>
                  </div>
                )}
                <input
                  id="file-input"
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </div>

              {error && (
                <div
                  className="mb-4 rounded-lg p-3"
                  style={{
                    backgroundColor: "rgba(220, 38, 38, 0.1)",
                    border: "1px solid rgba(220, 38, 38, 0.2)",
                  }}
                >
                  <p className="text-sm font-medium" style={{ color: "#DC2626" }}>
                    {error}
                  </p>
                </div>
              )}

              <div className="flex gap-3">
                {selectedFile && !result && (
                  <button
                    type="button"
                    onClick={handleReset}
                    className="flex-1 h-12 rounded-full font-bold transition-all"
                    style={{
                      backgroundColor: "rgba(90, 74, 58, 0.1)",
                      color: "#5A4A3A",
                    }}
                  >
                    Clear
                  </button>
                )}
                <button
                  type="submit"
                  disabled={loading || !selectedFile}
                  className="flex-1 h-12 rounded-full font-bold text-white transition-transform duration-300 hover:-translate-y-1 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                  style={{
                    background: "linear-gradient(135deg, #C59D5F, #D4AF37)",
                    boxShadow: "0 10px 25px rgba(197, 157, 95, 0.2)",
                  }}
                >
                  {loading ? "Analyzing..." : "Analyze Scan"}
                </button>
              </div>
            </form>
          </div>

          {/* Results Section */}
          <div
            className="rounded-3xl p-6 shadow-lg"
            style={{ backgroundColor: "white" }}
          >
            <h2
              className="text-xl font-bold mb-4"
              style={{ color: "#5A4A3A" }}
            >
              Analysis Results
            </h2>

            {!result ? (
              <div
                className="flex flex-col items-center justify-center py-12 text-center"
                style={{ color: "#857a6d" }}
              >
                <span className="material-symbols-outlined text-6xl mb-3 opacity-30">
                  analytics
                </span>
                <p className="text-base">
                  Upload a brain scan to see analysis results
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Main Result */}
                <div
                  className="rounded-2xl p-4 text-center"
                  style={{
                    backgroundColor: `${getSeverityColor(result.predicted_class)}15`,
                    border: `2px solid ${getSeverityColor(result.predicted_class)}30`,
                  }}
                >
                  <p className="text-sm font-medium mb-1" style={{ color: "#857a6d" }}>
                    Prediction
                  </p>
                  <h3
                    className="text-2xl font-bold mb-2"
                    style={{ color: getSeverityColor(result.predicted_class) }}
                  >
                    {result.predicted_class}
                  </h3>
                  <p
                    className="text-sm"
                    style={{ color: "#5A4A3A" }}
                  >
                    Confidence: {(result.confidence * 100).toFixed(1)}%
                  </p>
                </div>

                {/* Description */}
                <div
                  className="rounded-2xl p-4"
                  style={{ backgroundColor: "rgba(197, 157, 95, 0.05)" }}
                >
                  <p className="text-sm" style={{ color: "#5A4A3A" }}>
                    {getSeverityDescription(result.predicted_class)}
                  </p>
                </div>

                {/* Probabilities */}
                <div>
                  <p className="text-sm font-semibold mb-3" style={{ color: "#5A4A3A" }}>
                    Detailed Probabilities
                  </p>
                  <div className="space-y-2">
                    {Object.entries(result.probabilities)
                      .sort(([, a], [, b]) => b - a)
                      .map(([className, probability]) => (
                        <div key={className}>
                          <div className="flex justify-between text-sm mb-1">
                            <span style={{ color: "#5A4A3A" }}>{className}</span>
                            <span style={{ color: "#857a6d" }}>
                              {(probability * 100).toFixed(1)}%
                            </span>
                          </div>
                          <div
                            className="h-2 rounded-full overflow-hidden"
                            style={{ backgroundColor: "rgba(197, 157, 95, 0.1)" }}
                          >
                            <div
                              className="h-full rounded-full transition-all duration-500"
                              style={{
                                width: `${probability * 100}%`,
                                backgroundColor: getSeverityColor(className),
                              }}
                            />
                          </div>
                        </div>
                      ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-4 flex gap-3">
                  <button
                    onClick={handleReset}
                    className="flex-1 h-11 rounded-full font-semibold text-white transition-transform duration-300 hover:-translate-y-1"
                    style={{
                      background: "linear-gradient(135deg, #C59D5F, #D4AF37)",
                      boxShadow: "0 8px 20px rgba(197, 157, 95, 0.2)",
                    }}
                  >
                    Analyze Another
                  </button>
                </div>

                {/* Disclaimer */}
                <div
                  className="rounded-lg p-3 mt-4"
                  style={{
                    backgroundColor: "rgba(59, 130, 246, 0.05)",
                    border: "1px solid rgba(59, 130, 246, 0.1)",
                  }}
                >
                  <p className="text-xs" style={{ color: "#857a6d" }}>
                    <strong>Disclaimer:</strong> This is an AI-assisted analysis tool and should not replace professional medical diagnosis. Please consult with a healthcare professional for accurate diagnosis and treatment.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
