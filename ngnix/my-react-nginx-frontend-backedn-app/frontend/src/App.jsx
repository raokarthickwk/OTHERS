import { useState, useEffect } from 'react'

function App() {
  const [backendData, setBackendData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Relative path relies on NGINX proxy interception
    fetch('/api/v1/status')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        return res.json();
      })
      .then((data) => {
        setBackendData(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      backgroundColor: '#121214', margin: 0, padding: '20px', boxSizing: 'border-box',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    }}>
      <div style={{
        background: '#1e1e24', padding: '40px', borderRadius: '16px', maxWidth: '550px',
        width: '100%', boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)', textAlign: 'center', border: '1px solid #2a2a32'
      }}>
        <h1 style={{ fontSize: '2.5rem', color: '#ffffff', margin: '0 0 8px 0', lineHeight: '1.2' }}>React + NGINX</h1>
        <h2 style={{ fontSize: '1.8rem', color: '#646cff', margin: '0 0 16px 0', lineHeight: '1.2' }}>& Node.js Stack</h2>
        <p style={{ color: '#a1a1aa', fontSize: '0.95rem', margin: '0 0 32px 0' }}>Hosted via NGINX reverse proxy & fetching cluster data.</p>

        <div style={{ background: '#18181b', padding: '24px', borderRadius: '12px', textAlign: 'left', border: '1px solid #27272a' }}>
          <h3 style={{ color: '#ffffff', margin: '0 0 16px 0', borderBottom: '1px solid #27272a', paddingBottom: '10px' }}>Backend Status</h3>
          {loading && <p style={{ color: '#a1a1aa' }}>🔄 Fetching cluster details...</p>}
          {error && <p style={{ color: '#ef4444' }}>❌ Connection Error: {error}</p>}
          {backendData && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div><strong style={{ color: '#a1a1aa' }}>Status: </strong><span style={{ color: '#10b981', background: 'rgba(16, 185, 129, 0.1)', padding: '2px 8px', borderRadius: '4px' }}>{backendData.status}</span></div>
              <div><strong style={{ color: '#a1a1aa' }}>Message: </strong><span style={{ color: '#e4e4e7', fontStyle: 'italic' }}>"{backendData.message}"</span></div>
              <div><strong style={{ color: '#a1a1aa' }}>Time: </strong><code style={{ background: '#27272a', padding: '2px 6px', borderRadius: '4px', color: '#fda4af' }}>{new Date(backendData.timestamp).toLocaleTimeString()}</code></div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
export default App