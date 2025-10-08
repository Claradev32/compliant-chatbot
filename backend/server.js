require("dotenv").config();
const express = require("express");
const cors = require("cors");

// Import routes
const verificationRoutes = require("./routes/verification");
const complianceRoutes = require("./routes/compliance");
const chatRoutes = require("./routes/chat");
const parentalConsentRoutes = require("./routes/parentalConsent");
const complaintsRoutes = require("./routes/complaints");

// Import middleware
const {
  anonymizeRequest,
  enforceDataRetention,
} = require("./middleware/dataProtection");

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json());
app.use(anonymizeRequest);
app.use(enforceDataRetention(process.env.DATA_RETENTION_DAYS || 90));

// Routes
app.use("/api", verificationRoutes);
app.use("/api", complianceRoutes);
app.use("/api", chatRoutes);
app.use("/api", parentalConsentRoutes);
app.use("/api", complaintsRoutes);

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error("Server error:", err);
  res.status(500).json({
    error: "Internal server error",
    message: process.env.NODE_ENV === "development" ? err.message : undefined,
  });
});

app.listen(PORT, () => {
  console.log(`Compliant chatbot server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV}`);
});
