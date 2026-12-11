function ContributionsCard({ analysis }) {
    if (!analysis) return null;

    return (
        <div className="card fade-in">
            <div className="card-header">
                <div className="card-icon">🏆</div>
                <div className="card-title">Key Contributions</div>
            </div>

            <ul className="contributions-list">
                {analysis.key_contributions.map((item, i) => (
                    <li key={i} className="contribution-item">
                        <span className="contribution-num">{i + 1}</span>
                        {item}
                    </li>
                ))}
            </ul>
        </div>
    );
}

export default ContributionsCard;
