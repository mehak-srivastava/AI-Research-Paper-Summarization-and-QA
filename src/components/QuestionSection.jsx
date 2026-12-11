import { useState } from "react";
import { askQuestion } from "../services/api";
import LoadingSpinner from "./LoadingSpinner";

function QuestionSection({ paperText }) {
    const [question, setQuestion] = useState("");
    const [answer, setAnswer] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleAsk = async () => {
        if (!question.trim()) return;
        if (!paperText) {
            setError("Please upload and analyze a paper first.");
            return;
        }

        try {
            setLoading(true);
            setAnswer("");
            setError("");

            const data = await askQuestion(paperText, question);
            setAnswer(data.answer);
        } catch (err) {
            console.error(err);
            setError(err.message || "Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleAsk();
        }
    };

    return (
        <div className="card">
            <div className="card-header">
                <div className="card-icon">💬</div>
                <div className="card-title">Ask Questions</div>
            </div>

            <div className="question-input-row">
                <input
                    id="question-input"
                    className="input"
                    type="text"
                    placeholder={
                        paperText
                            ? "Ask anything about the paper… (Enter to submit)"
                            : "Upload a paper above to start asking questions"
                    }
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    onKeyDown={handleKeyDown}
                    disabled={!paperText || loading}
                />
                <button
                    id="ask-btn"
                    className="btn btn-primary"
                    onClick={handleAsk}
                    disabled={loading || !paperText || !question.trim()}
                >
                    {loading ? "…" : "Ask"}
                </button>
            </div>

            {loading && <LoadingSpinner message="Thinking…" />}

            {!loading && error && (
                <div className="status-message error" style={{ marginTop: 16 }}>
                    ❌ {error}
                </div>
            )}

            {!loading && answer && (
                <div className="answer-box">
                    <div className="answer-label">Answer</div>
                    <div className="answer-text">{answer}</div>
                </div>
            )}
        </div>
    );
}

export default QuestionSection;