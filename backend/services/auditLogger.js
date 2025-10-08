// server/services/auditLogger.js
const { MongoClient } = require('mongodb');

let client;
let db;
let auditLog;

async function initializeDatabase() {
  if (!client) {
    client = new MongoClient(process.env.MONGODB_URI || 'mongodb://localhost:27017');
    await client.connect();
    db = client.db('chatbot_compliance');
    auditLog = db.collection('audit_events');
  }
}

async function logAuditEvent(event) {
  try {
    await initializeDatabase();
    
    const record = {
      ...event,
      _id: `audit_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date()
    };
    
    await auditLog.insertOne(record);
    return record._id;
  } catch (error) {
    console.error('Audit logging failed (continuing without audit):', error.message);
    return null;
  }
}

module.exports = { logAuditEvent };