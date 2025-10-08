// components/Footer.jsx
export default function ComplianceFooter() {
  return (
    <footer className="app-footer">
      <div className="footer-content">
        <div className="footer-left">
          <div className="status-indicator">
            <div className="status-dot"></div>
            <span>AI Chatbot Active</span>
          </div>
          <a href="/privacy" className="footer-link">
            Privacy Policy
          </a>
          <a href="/data-usage" className="footer-link">
            Data Usage
          </a>
        </div>
        <div>
          <span>Emergency? Call 988 or 911</span>
        </div>
      </div>
    </footer>
  );
}
