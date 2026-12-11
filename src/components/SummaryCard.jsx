function SummaryCard({ analysis }) {
    if (!analysis) return null;

    return (
        <div className="card fade-in">
            <div className="card-header">
                <div className="card-icon">📋</div>
                <div className="card-title">AI Summary</div>
            </div>
            <p className="summary-text">{analysis.summary}</p>
        </div>
    );
}

export default SummaryCard;