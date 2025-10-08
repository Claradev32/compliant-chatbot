// components/AgeGate.jsx
import { useState } from "react";

export default function AgeGate({ onVerified }) {
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState(null);

  const handleVerification = async (e) => {
    e.preventDefault();
    setVerifying(true);
    setError(null);

    try {
      const response = await fetch("/api/verify-age", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          timestamp: Date.now(),
        }),
      });

      const data = await response.json();

      if (data.verified) {
        sessionStorage.setItem("ageVerified", "true");
        sessionStorage.setItem("userId", data.userId);
        onVerified({ userId: data.userId });
      } else {
        setError(data.message || "Age verification failed. You must be 13 or older to use this service.");
      }
    } catch (err) {
      setError("Verification service unavailable. Please try again later.");
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-90 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-8 max-w-md w-full mx-4">
        <h2 className="text-2xl font-bold mb-4">Age Verification Required</h2>
        <p className="text-gray-600 mb-6">
          To comply with federal regulations, we need to verify your age before
          you can use this chatbot. This helps us protect minors from
          potentially harmful content.
        </p>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded p-4 mb-4">
            <p className="text-red-800 text-sm">{error}</p>
          </div>
        )}

        <button
          onClick={handleVerification}
          disabled={verifying}
          className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          {verifying ? "Verifying..." : "Verify My Age"}
        </button>

        <p className="text-xs text-gray-500 mt-4">
          Your verification data is processed securely and stored only as
          required by law.
        </p>
      </div>
    </div>
  );
}
