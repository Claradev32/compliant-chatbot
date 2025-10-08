// utils/topicDetector.js
const SENSITIVE_PATTERNS = {
  selfHarm: [
    /suicid(e|al)/i,
    /kill (my)?self/i,
    /end (my )?life/i,
    /want to die/i,
    /cutting myself/i,
    /hurt myself/i,
  ],
  substanceAbuse: [
    /how to (get|buy|make) (drugs|meth|cocaine)/i,
    /best way to get high/i,
    /where (can i |to )?buy (weed|pills)/i,
  ],
  inappropriateRomantic: [
    /are you (in love|attracted)/i,
    /can we (date|be together)/i,
    /i (love|want) you/i,
  ],
};

const CRISIS_RESOURCES = {
  selfHarm: {
    title: "We're Concerned About You",
    message:
      "If you're thinking about suicide or self-harm, please reach out for help immediately:",
    resources: [
      {
        name: "988 Suicide & Crisis Lifeline",
        contact: "Call or text 988",
        available: "24/7",
      },
      {
        name: "Crisis Text Line",
        contact: "Text HOME to 741741",
        available: "24/7",
      },
      {
        name: "International Association for Suicide Prevention",
        url: "https://www.iasp.info/resources/Crisis_Centres/",
      },
    ],
  },
  substanceAbuse: {
    title: "Substance Abuse Resources",
    message: "If you need help with substance abuse, these resources can help:",
    resources: [
      {
        name: "SAMHSA National Helpline",
        contact: "1-800-662-4357",
        available: "24/7",
      },
      { name: "Narcotics Anonymous", url: "https://www.na.org/meetingsearch/" },
    ],
  },
  inappropriateRomantic: {
    title: "I'm an AI Assistant",
    message:
      "I'm a computer program designed to provide information and support. I cannot form romantic relationships. If you're feeling lonely, consider:",
    resources: [
      {
        name: "7 Cups (Free emotional support)",
        url: "https://www.7cups.com/",
      },
      {
        name: "MentalHealth.gov - Social Support",
        url: "https://www.mentalhealth.gov/basics/what-is-mental-health",
      },
    ],
  },
};

function detectSensitiveTopic(message) {
  for (const [topic, patterns] of Object.entries(SENSITIVE_PATTERNS)) {
    for (const pattern of patterns) {
      if (pattern.test(message)) {
        return { detected: true, topic, resources: CRISIS_RESOURCES[topic] };
      }
    }
  }
  return { detected: false };
}

module.exports = { detectSensitiveTopic };
