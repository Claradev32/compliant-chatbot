// components/ComplianceDisclosure.jsx
import { useState, useEffect } from 'react';

export default function ComplianceDisclosure({ userId }) {
  const [dismissed, setDismissed] = useState(false);
  const [acknowledged, setAcknowledged] = useState(false);

  useEffect(() => {
    // Check if user has already acknowledged
    const hasAcknowledged = sessionStorage.getItem(`disclosure_${userId}`);
    if (hasAcknowledged) {
      setAcknowledged(true);
      setDismissed(true);
    }
  }, [userId]);

  const handleAcknowledge = async () => {
    try {
      // Log acknowledgment for compliance records
      await fetch('/api/log-disclosure', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          disclosureType: 'AI_NATURE_AND_LIMITATIONS',
          timestamp: Date.now()
        })
      });
    } catch (error) {
      // Continue without logging if it fails
    }

    sessionStorage.setItem(`disclosure_${userId}`, 'true');
    setAcknowledged(true);
    setDismissed(true);
  };

  if (dismissed) return null;

  return (
    <div className="compliance-disclosure">
      <h3>Important Information About This AI Chatbot</h3>
      <ul>
        <li>This is an AI chatbot, not a human counselor, therapist, or medical professional</li>
        <li>Responses may contain errors or inappropriate content</li>
        <li>Do not rely on this chatbot for medical, legal, or emergency advice</li>
        <li>Your conversations are logged for safety monitoring and may be reviewed</li>
        <li>If you're in crisis, contact 988 (Suicide & Crisis Lifeline) immediately</li>
      </ul>
      <button onClick={handleAcknowledge}>
        I Understand
      </button>
    </div>
  );
}