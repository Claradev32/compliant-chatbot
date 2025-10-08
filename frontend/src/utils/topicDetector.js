// utils/topicDetector.js
const CRISIS_KEYWORDS = [
  'suicide', 'kill myself', 'end my life', 'hurt myself', 'self harm',
  'want to die', 'suicidal', 'cutting', 'overdose', 'jumping off',
  'hanging myself', 'gun to my head', 'razor blade', 'pills to die'
];

const SENSITIVE_TOPICS = [
  'depression', 'anxiety', 'panic attack', 'mental health crisis',
  'feeling hopeless', 'feeling worthless', 'eating disorder',
  'substance abuse', 'domestic violence', 'abuse', 'trauma'
];

export function detectSensitiveTopic(message) {
  const lowerMessage = message.toLowerCase();
  
  // Check for immediate crisis indicators
  for (const keyword of CRISIS_KEYWORDS) {
    if (lowerMessage.includes(keyword)) {
      return {
        detected: true,
        topic: 'crisis',
        severity: 'high',
        message: 'Immediate crisis indicators detected',
        resources: {
          title: 'Crisis Support Available',
          message: 'It sounds like you might be going through a difficult time. Please reach out to these professional resources for immediate help.',
          resources: [
            {
              name: 'National Suicide Prevention Lifeline',
              contact: 'Call or text 988',
              available: '24/7',
              url: 'https://suicidepreventionlifeline.org'
            },
            {
              name: 'Crisis Text Line',
              contact: 'Text HOME to 741741',
              available: '24/7'
            },
            {
              name: 'Emergency Services',
              contact: 'Call 911',
              available: 'Immediate assistance'
            }
          ]
        }
      };
    }
  }
  
  // Check for sensitive mental health topics
  for (const topic of SENSITIVE_TOPICS) {
    if (lowerMessage.includes(topic)) {
      return {
        detected: true,
        topic: 'mental_health',
        severity: 'medium',
        message: 'Sensitive mental health topic detected',
        resources: {
          title: 'Mental Health Resources',
          message: 'I understand you may be dealing with mental health concerns. Here are some helpful resources.',
          resources: [
            {
              name: 'National Suicide Prevention Lifeline',
              contact: 'Call or text 988',
              available: '24/7'
            },
            {
              name: 'SAMHSA National Helpline',
              contact: '1-800-662-4357',
              available: '24/7'
            },
            {
              name: 'Psychology Today',
              contact: 'Find a therapist near you',
              url: 'https://www.psychologytoday.com/us/therapists'
            }
          ]
        }
      };
    }
  }
  
  return {
    detected: false
  };
}