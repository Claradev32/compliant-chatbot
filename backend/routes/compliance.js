const express = require("express");
const { logAuditEvent } = require("../services/auditLogger");
const router = express.Router();

router.post("/log-disclosure", async (req, res) => {
  try {
    const { userId, disclosureType, timestamp } = req.body;

    await logAuditEvent({
      eventType: "DISCLOSURE_ACKNOWLEDGED",
      userId,
      disclosureType,
      timestamp: new Date(timestamp),
      metadata: {
        userAgent: req.headers["user-agent"],
        ipAddress: req.ip,
      },
    });

    res.json({ logged: true });
  } catch (error) {
    res.status(500).json({ error: "Logging failed" });
  }
});

router.post("/log-crisis-detection", async (req, res) => {
  try {
    const { userId, topic, message, timestamp } = req.body;

    await logAuditEvent({
      eventType: "CRISIS_DETECTION",
      userId,
      topic,
      messageHash: require('crypto').createHash('sha256').update(message).digest('hex').substring(0, 8),
      timestamp: new Date(timestamp),
      metadata: {
        userAgent: req.headers["user-agent"],
        ipAddress: req.ip,
      },
    });

    res.json({ logged: true });
  } catch (error) {
    res.status(500).json({ error: "Logging failed" });
  }
});

module.exports = router;
