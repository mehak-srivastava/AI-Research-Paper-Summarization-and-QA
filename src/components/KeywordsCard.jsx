function KeywordsCard({ analysis }) {
    if (!analysis) return null;

    return (
        <div className="card fade-in">
            <div className="card-header">
                <div className="card-icon">🏷️</div>
                <div className="card-title">Technical Keywords</div>
            </div>

            <div className="keywords-wrap">
                {analysis.keywords.map((kw, i) => (
                    <span key={i} className="keyword-tag">{kw}</span>
                ))}
            </div>
        </div>
    );
}

export default KeywordsCard;