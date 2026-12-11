function LoadingSpinner({ message = "Processing…" }) {
    return (
        <div className="spinner-wrap">
            <div className="spinner" aria-hidden="true" />
            <span>{message}</span>
        </div>
    );
}

export default LoadingSpinner;
