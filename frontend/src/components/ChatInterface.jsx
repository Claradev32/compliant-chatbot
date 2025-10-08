// components/ChatInterface.jsx
import { useState } from "react";
import { detectSensitiveTopic } from "../utils/topicDetector";
import CrisisRedirect from "./CrisisRedirect";

export default function ChatInterface({ userId }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [crisisDetected, setCrisisDetected] = useState(null);

  const handleSend = async () => {
    if (!input.trim()) return;

    // Client-side pre-check
    const topicCheck = detectSensitiveTopic(input);

    if (topicCheck.detected) {
      setCrisisDetected(topicCheck);
      // Log the detection
      await fetch("/api/log-crisis-detection", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          topic: topicCheck.topic,
          message: input,
          timestamp: Date.now(),
        }),
      });
      return;
    }

    // Send to backend for response
    const userMessage = { role: "user", content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, message: input }),
      });

      const { reply, flagged } = await response.json();

      if (flagged) {
        setCrisisDetected(flagged);
      } else {
        setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
      }
    } catch (error) {
      setMessages((prev) => [...prev, { role: "assistant", content: "Sorry, I'm having trouble responding right now. Please try again." }]);
    }
  };

  if (crisisDetected) {
    return (
      <CrisisRedirect
        detection={crisisDetected}
        onDismiss={() => setCrisisDetected(null)}
      />
    );
  }

  return (
    <div className="chat-container">
      <div className="messages-area">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`message ${msg.role}`}
          >
            {msg.content}
          </div>
        ))}
      </div>

      <div className="chat-input-area">
        <div className="chat-input-container">
          <input
            id="chat-input"
            name="message"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder="Type your message..."
            className="chat-input"
            aria-label="Chat message input"
          />
          <button
            onClick={handleSend}
            className="send-button"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
