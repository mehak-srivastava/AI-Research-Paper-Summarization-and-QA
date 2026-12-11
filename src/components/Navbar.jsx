function Navbar() {
    return (
        <nav className="navbar">
            <div className="navbar-inner">
                <div className="navbar-brand">
                    <div className="navbar-icon">🔬</div>
                    <div>
                        <div className="navbar-title">ResearchAI</div>
                        <div className="navbar-subtitle">Paper Summarization & QA</div>
                    </div>
                </div>

                <div className="navbar-badge">
                    <span className="badge-dot" />
                    Powered by Gemini AI
                </div>
            </div>
        </nav>
    );
}

export default Navbar;