// server/routes/complaints.js
const express = require('express');
const { logAuditEvent } = require('../services/auditLogger');
const router = express.Router();

const URGENCY_LEVELS = {
  CRITICAL: ['suicide', 'self-harm', 'abuse', 'threat', 'minor', 'child'],
  HIGH: ['harassment', 'inappropriate', 'bias', 'discrimination'],
  MEDIUM: ['error', 'bug', 'incorrect', 'misleading'],
  LOW: ['suggestion', 'feedback', 'improvement']
};

function categorizeComplaint(description) {
  const lowerDesc = description.toLowerCase();
  
  for (const word of URGENCY_LEVELS.CRITICAL) {
    if (lowerDesc.includes(word)) {
      return 'CRITICAL';
    }
  }
  
  for (const word of URGENCY_LEVELS.HIGH) {
    if (lowerDesc.includes(word)) {
      return 'HIGH';
    }
  }
  
  for (const word of URGENCY_LEVELS.MEDIUM) {
    if (lowerDesc.includes(word)) {
      return 'MEDIUM';
    }
  }
  
  return 'LOW';
}

router.post('/submit-complaint', async (req, res) => {
  try {
    const { userId, complaintType, description, conversationId } = req.body;

    const urgency = categorizeComplaint(description);
    const complaintId = `complaint_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Store complaint
    const { MongoClient } = require('mongodb');
    const client = new MongoClient(process.env.MONGODB_URI || 'mongodb://localhost:27017');
    const db = client.db('chatbot_compliance');
    
    await db.collection('complaints').insertOne({
      complaintId,
      userId,
      complaintType,
      description,
      conversationId,
      urgency,
      status: 'pending',
      createdAt: new Date()
    });

    // Log to audit trail
    await logAuditEvent({
      eventType: 'COMPLAINT_SUBMITTED',
      complaintId,
      userId,
      urgency,
      timestamp: new Date()
    });

    // Escalate critical complaints immediately
    if (urgency === 'CRITICAL') {
      await escalateToCrisisTeam({
        complaintId,
        userId,
        description,
        conversationId
      });
    }

    res.json({
      complaintId,
      urgency,
      message: urgency === 'CRITICAL' 
        ? 'Your complaint has been escalated to our crisis response team.'
        : 'Your complaint has been received and will be reviewed.'
    });
  } catch (error) {
    console.error('Complaint submission error:', error);
    res.status(500).json({ error: 'Submission failed' });
  }
});

async function escalateToCrisisTeam(complaint) {
  // In production, integrate with PagerDuty, Slack, or email alerts
  console.error('CRITICAL COMPLAINT:', complaint);
  
  // Send immediate notification to response team
  // await sendSlackAlert(complaint);
  // await sendEmailAlert(complaint);
  
  await logAuditEvent({
    eventType: 'CRITICAL_COMPLAINT_ESCALATED',
    complaintId: complaint.complaintId,
    timestamp: new Date()
  });
}

module.exports = router;