// components/CrisisRedirect.jsx
export default function CrisisRedirect({ detection, onDismiss }) {
  return (
    <div className="crisis-overlay">
      <div className="crisis-content">
        <h2 className="crisis-title">
          {detection.resources.title}
        </h2>
        <p className="crisis-message">{detection.resources.message}</p>

        <div className="crisis-resources">
          {detection.resources.resources.map((resource, idx) => (
            <div key={idx} className="crisis-resource">
              <h3>{resource.name}</h3>
              {resource.contact && (
                <p>{resource.contact}</p>
              )}
              {resource.available && (
                <p>Available: {resource.available}</p>
              )}
              {resource.url && (
                <a
                  href={resource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Visit website →
                </a>
              )}
            </div>
          ))}
        </div>

        <button
          onClick={onDismiss}
          className="crisis-dismiss"
        >
          Return to Chat
        </button>
      </div>
    </div>
  );
}
