import { Component } from "react";
import { Sprout, RotateCcw } from "lucide-react";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: "" };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || "Unexpected UI error",
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-forest-50 p-6">
          <div className="w-full max-w-md rounded-2xl border border-forest-200 bg-white p-6 text-center shadow-sm">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-forest-100 text-forest-700">
              <Sprout className="h-6 w-6" />
            </div>
            <h1 className="mt-4 text-lg font-extrabold text-forest-950">
              Something went wrong in GeoDrop
            </h1>
            <p className="mt-1.5 text-xs text-forest-700">
              {this.state.errorMessage}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-forest-600 px-4 py-2 text-xs font-bold text-white hover:bg-forest-700"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reload App
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
