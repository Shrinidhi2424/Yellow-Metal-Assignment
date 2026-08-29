import React from 'react';

/**
 * React Error Boundary Component
 * Catches JavaScript runtime errors anywhere in the component tree,
 * logs the error, and renders a fallback UI instead of crashing to a blank white screen.
 */
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('[ErrorBoundary caught error]', error, errorInfo);
  }

  handleReload = () => {
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#0B0F19',
          color: '#F9FAFB',
          padding: '2rem',
          fontFamily: "'Plus Jakarta Sans', sans-serif",
        }}>
          <div style={{
            maxWidth: '540px',
            width: '100%',
            background: '#111827',
            border: '1px solid rgba(234, 179, 8, 0.3)',
            borderRadius: '16px',
            padding: '2.5rem',
            textAlign: 'center',
            boxShadow: '0 20px 40px rgba(0, 0, 0, 0.6)',
          }}>
            <div style={{
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              background: 'rgba(239, 68, 68, 0.12)',
              border: '2px solid #EF4444',
              color: '#EF4444',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1.5rem',
              fontSize: '1.5rem',
              fontWeight: 'bold',
            }}>
              !
            </div>
            <h2 style={{
              fontFamily: "'Outfit', sans-serif",
              fontSize: '1.5rem',
              fontWeight: 700,
              marginBottom: '0.5rem',
            }}>
              Something Went Wrong
            </h2>
            <p style={{ color: '#9CA3AF', fontSize: '0.9rem', marginBottom: '2rem', lineHeight: 1.5 }}>
              The application encountered an unexpected runtime error. Your collateral data is safe on the server.
            </p>
            <button
              onClick={this.handleReload}
              style={{
                background: 'linear-gradient(135deg, #FDE047 0%, #EAB308 50%, #B45309 100%)',
                color: '#0B0F19',
                border: 'none',
                padding: '0.85rem 1.75rem',
                borderRadius: '8px',
                fontWeight: 700,
                fontSize: '0.95rem',
                cursor: 'pointer',
                boxShadow: '0 4px 14px rgba(234, 179, 8, 0.3)',
              }}
            >
              Reload Gold Loan Portal
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
