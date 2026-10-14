import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import ErrorBoundary from './components/ErrorBoundary';

// Global error handlers to prevent silent crashes and unhandled promise halts
if (typeof window !== 'undefined') {
  window.addEventListener('unhandledrejection', (event) => {
    console.warn('[Global Unhandled Rejection Prevented]:', event.reason);
    // Prevent the default browser crash dialog
    event.preventDefault();
  });

  window.addEventListener('error', (event) => {
    // Filter out common harmless 3rd-party/cross-origin extension errors
    if (event.message?.includes('ResizeObserver') || event.message?.includes('Script error.')) {
      event.preventDefault();
      return;
    }
    console.warn('[Global Window Error Caught]:', event.error || event.message);
  });
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);
