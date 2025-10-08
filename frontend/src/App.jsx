import { useState } from "react";
import AgeGate from "./components/AgeGate";
import ComplianceDisclosure from "./components/ComplianceDisclosure";
import ChatInterface from "./components/ChatInterface";
import ComplianceFooter from "./components/Footer";

function App() {
  const [verified, setVerified] = useState(false);
  const [userId, setUserId] = useState(null);

  const handleVerified = ({ userId }) => {
    setVerified(true);
    setUserId(userId);
  };

  if (!verified) {
    return <AgeGate onVerified={handleVerified} />;
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Compliant AI Chatbot</h1>
        <p>Built with FTC safety guidelines</p>
      </header>

      <ComplianceDisclosure userId={userId} />

      <main className="chat-container">
        <ChatInterface userId={userId} />
      </main>

      <ComplianceFooter />
    </div>
  );
}

export default App;
