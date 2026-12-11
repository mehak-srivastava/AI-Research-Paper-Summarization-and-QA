import { useState } from "react";
import { comparePrompts } from "../services/api";
import LoadingSpinner from "./LoadingSpinner";

function PromptComparison({ paperText, comparison, setComparison }) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleCompare = async () => {
        if (!paperText) {
            setError("Please upload and analyze a paper first.");
            return;
        }

        try {
            setLoading(true);
            setError("");
            setComparison(null);

            const data = await comparePrompts(paperText);
            setComparison(data);
        } catch (err) {
            console.error(err);
            setError(err.message || "Comparison failed. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="card">
            <div className="card-header">
                <div className="card-icon">⚖️</div>
                <div className="card-title">Prompt Engineering Comparison</div>
            </div>

            <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 16 }}>
                Compare how <strong style={{ color: "var(--accent)" }}>Zero-shot</strong> and{" "}
                <strong style={{ color: "var(--accent-2)" }}>Chain-of-Thought</strong> prompting
                strategies analyze your paper differently.
            </p>

            <button
                id="compare-prompts-btn"
                className="btn btn-primary"
                onClick={handleCompare}
                disabled={loading || !paperText}
            >
                {loading ? "Comparing…" : "Run Comparison"}
            </button>

            {loading && <LoadingSpinner message="Running both prompt strategies…" />}

            {!loading && error && (
                <div className="status-message error" style={{ marginTop: 16 }}>
                    ❌ {error}
                </div>
            )}

            {!loading && comparison && (
                <div className="fade-in">
                    <div className="comparison-grid">
                        <div className="comparison-panel">
                            <div className="comparison-panel-title">
                                <span className="comparison-panel-dot" />
                                Zero-shot Prompt
                            </div>
                            <div className="comparison-panel-text">
                                {comparison.zero_shot}
                            </div>
                        </div>

                        <div className="comparison-panel">
                            <div className="comparison-panel-title">
                                <span className="comparison-panel-dot" />
                                Chain-of-Thought Prompt
                            </div>
                            <div className="comparison-panel-text">
                                {comparison.chain_of_thought}
                            </div>
                        </div>
                    </div>

                    <div className="comparison-note">
                        💡 <strong>Analysis:</strong> {comparison.comparison}
                    </div>
                </div>
            )}
        </div>
    );
}

export default PromptComparison;