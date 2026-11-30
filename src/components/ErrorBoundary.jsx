import React from "react";

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen bg-[#faf8f1] text-[#3d3826] flex items-center justify-center p-6">
          <div className="max-w-xl w-full border border-[#d9d8d0] bg-[#fcfcfc] rounded-[10px] p-6 space-y-3 shadow-[0_1px_3px_rgba(61,56,38,0.06)]">
            <p className="text-xs font-mono text-[#cb6441]">
              Application Runtime Error
            </p>
            <h1 className="font-display font-semibold text-xl text-[#3d3826]">
              Something failed while rendering the page.
            </h1>
            <pre className="text-xs text-[#3c1c11] bg-[#ede8d9] border border-[#d9d8d0] rounded-md p-3 overflow-auto">
              {String(this.state.error?.message || this.state.error)}
            </pre>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-[#cb6441] hover:bg-[#b55535] text-white rounded-md text-sm font-sans font-medium cursor-pointer transition-colors"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
