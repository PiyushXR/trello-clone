import { Component } from 'react';
import { AlertOctagon } from 'lucide-react';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    // eslint-disable-next-line no-console
    console.error('[ErrorBoundary]', error, info);
  }

  handleReset = () => {
    this.setState({ hasError: false });
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-paper-100 px-6 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-coral-50 text-coral-500">
            <AlertOctagon size={28} />
          </div>
          <div>
            <h1 className="font-display text-xl font-semibold text-ink-800">
              Something went wrong
            </h1>
            <p className="mt-1 text-sm text-ink-400">
              An unexpected error occurred. Try reloading the page.
            </p>
          </div>
          <button type="button" onClick={this.handleReset} className="btn-primary">
            Back to dashboard
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
