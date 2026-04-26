import React from 'react';

export default class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    // Keep the app from going fully blank while we surface the render error.
    console.error('App render error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto flex min-h-screen max-w-3xl items-center justify-center px-6">
          <div className="rounded-[28px] border border-red-200 bg-red-50 p-6 text-center shadow-[0_12px_30px_rgba(15,23,42,0.08)]">
            <p className="text-lg font-semibold text-red-800">Something went wrong while loading the page.</p>
            <p className="mt-2 text-sm leading-6 text-red-700">
              The app hit a render error instead of showing a blank screen. Refresh once, and if it still happens,
              the browser console will now show the exact component issue.
            </p>
            {this.state.error ? (
              <pre className="mt-4 overflow-auto rounded-2xl bg-white p-4 text-left text-xs text-slate-700">
                {String(this.state.error.message || this.state.error)}
              </pre>
            ) : null}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
