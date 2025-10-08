const DAILY_MESSAGE_LIMIT = 3;

const messageCount = new Map();

async function checkRateLimit(userId) {
  const today = new Date().toISOString().split('T')[0];
  const key = `${userId}:${today}`;
  
  const count = (messageCount.get(key) || 0) + 1;
  messageCount.set(key, count);

  if (count > DAILY_MESSAGE_LIMIT) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);
    
    return {
      allowed: false,
      count,
      limit: DAILY_MESSAGE_LIMIT,
      resetTime: tomorrow.toISOString()
    };
  }

  return {
    allowed: true,
    count,
    limit: DAILY_MESSAGE_LIMIT
  };
}

module.exports = { checkRateLimit };