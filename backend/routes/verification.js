const express = require('express');
const { logAuditEvent } = require('../services/auditLogger');
const router = express.Router();

router.post('/verify-age', async (req, res) => {
  try {
    // Random verification for demo (50/50 chance)
    const verified = Math.random() > 0.5;
    const userId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    try {
      await logAuditEvent({
        eventType: 'AGE_VERIFICATION',
        userId,
        verified,
        timestamp: new Date(),
        ipAddress: req.ip,
        metadata: {
          provider: 'demo_random',
          sessionId: req.body.timestamp
        }
      });
    } catch (auditError) {
      // Continue without audit if it fails
    }

    if (verified) {
      res.cookie('verified', userId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        maxAge: 24 * 60 * 60 * 1000
      });
    }

    res.json({ 
      verified, 
      userId: verified ? userId : null,
      message: verified ? 'Age verification successful' : 'Age verification failed - you must be 13 or older to use this service'
    });
  } catch (error) {
    res.status(500).json({ error: 'Verification service temporarily unavailable' });
  }
});

module.exports = router;