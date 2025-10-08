// server/routes/parentalConsent.js
const express = require('express');
const { logAuditEvent } = require('../services/auditLogger');
const router = express.Router();

router.post('/request-parental-consent', async (req, res) => {
  try {
    const { userId, childAge, parentEmail } = req.body;

    if (childAge >= 13) {
      return res.json({ consentRequired: false });
    }

    // Generate consent token
    const consentToken = crypto.randomBytes(32).toString('hex');
    const consentExpiry = new Date();
    consentExpiry.setDate(consentExpiry.getDate() + 7); // 7 days to respond

    // Store consent request
    const { MongoClient } = require('mongodb');
    const client = new MongoClient(process.env.MONGODB_URI || 'mongodb://localhost:27017');
    const db = client.db('chatbot_compliance');
    
    await db.collection('parental_consent').insertOne({
      userId,
      childAge,
      parentEmail,
      consentToken,
      consentExpiry,
      status: 'pending',
      createdAt: new Date()
    });

    // Send email to parent (integrate with your email service)
    // await sendConsentEmail(parentEmail, consentToken);

    await logAuditEvent({
      eventType: 'PARENTAL_CONSENT_REQUESTED',
      userId,
      parentEmail: hashPII(parentEmail),
      timestamp: new Date()
    });

    res.json({
      consentRequired: true,
      message: 'Parental consent email sent. Please check your email.'
    });
  } catch (error) {
    console.error('Parental consent error:', error);
    res.status(500).json({ error: 'Consent request failed' });
  }
});

router.get('/verify-consent/:token', async (req, res) => {
  try {
    const { token } = req.params;
    
    const { MongoClient } = require('mongodb');
    const client = new MongoClient(process.env.MONGODB_URI || 'mongodb://localhost:27017');
    const db = client.db('chatbot_compliance');
    
    const consent = await db.collection('parental_consent').findOne({
      consentToken: token,
      consentExpiry: { $gt: new Date() },
      status: 'pending'
    });

    if (!consent) {
      return res.status(400).json({ error: 'Invalid or expired consent token' });
    }

    // Update consent status
    await db.collection('parental_consent').updateOne(
      { consentToken: token },
      { $set: { status: 'approved', approvedAt: new Date() } }
    );

    await logAuditEvent({
      eventType: 'PARENTAL_CONSENT_APPROVED',
      userId: consent.userId,
      timestamp: new Date()
    });

    res.json({ approved: true });
  } catch (error) {
    console.error('Consent verification error:', error);
    res.status(500).json({ error: 'Verification failed' });
  }
});

module.exports = router;