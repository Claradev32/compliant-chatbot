// middleware/dataProtection.js

function anonymizeRequest(req, res, next) {
  if (req.body && req.body.email) {
    req.body.emailHash = hashEmail(req.body.email);
    delete req.body.email;
  }
  req.anonymizedIP = anonymizeIP(req.ip || req.connection.remoteAddress);

  next();
}

function enforceDataRetention(retentionDays = 90) {
  return (req, res, next) => {
    res.set("Data-Retention-Policy", `${retentionDays} days`);
    next();
  };
}

function hashEmail(email) {
  const crypto = require("crypto");
  return crypto
    .createHash("sha256")
    .update(email)
    .digest("hex")
    .substring(0, 8);
}

function anonymizeIP(ip) {
  if (!ip) return "unknown";

  if (ip.includes(".")) {
    const parts = ip.split(".");
    return `${parts[0]}.${parts[1]}.${parts[2]}.xxx`;
  }

  if (ip.includes(":")) {
    const parts = ip.split(":");
    return parts.slice(0, 4).join(":") + "::xxxx";
  }

  return "unknown";
}

module.exports = {
  anonymizeRequest,
  enforceDataRetention,
};
