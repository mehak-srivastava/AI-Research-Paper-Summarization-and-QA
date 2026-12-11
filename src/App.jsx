import { useState, useEffect } from "react";
import Navbar from "./components/Navbar";
import UploadSection from "./components/UploadSection";
import SummaryCard from "./components/SummaryCard";
import ContributionsCard from "./components/ContributionsCard";
import KeywordsCard from "./components/KeywordsCard";
import QuestionSection from "./components/QuestionSection";
import PromptComparison from "./components/PromptComparison";
import { BASE_URL, checkHealth } from "./services/api";

import "./index.css";
import "./App.css";

function App() {
    const [paperText, setPaperText] = useState("");
    const [analysis, setAnalysis] = useState(null);
    const [comparison, setComparison] = useState(null);
    const [backendOnline, setBackendOnline] = useState(null); // null = checking
    const [keyConfigured, setKeyConfigured] = useState(true);

    // Check backend health on mount
    useEffect(() => {
        checkHealth()
            .then((d) => {
                setBackendOnline(d.status === "ok");
                setKeyConfigured(Boolean(d.api_key_configured));
            })
            .catch(() => setBackendOnline(false));
    }, []);

    return (
        <div className="app-wrapper">
            <Navbar />

            <main className="container">
                {/* Hero */}
                <div className="page-hero">
                    <div className="page-hero-badge">✨ AI-Powered</div>
                    <h1 className="page-hero-title">
                        Research Paper<br />Summarization & QA
                    </h1>
                    <p className="page-hero-subtitle">
                        Upload any research paper and instantly get an AI-generated
                        summary, key contributions, and answers to your questions.
                    </p>
                </div>

                {/* Backend offline warning */}
                {backendOnline === false && (
                    <div className="banner banner-error">
                        ⚠️ Cannot reach the backend server at <code>{BASE_URL}</code>.
                        Please start it with:{" "}
                        <code>cd backend && uvicorn main:app --reload</code>
                    </div>
                )}

                {backendOnline && !keyConfigured && (
                    <div className="banner banner-error">
                        ⚠️ The backend is running but no Gemini API key is set. Copy{" "}
                        <code>backend/.env.example</code> to <code>backend/.env</code>, add your key, and restart the backend.
                    </div>
                )}

                <UploadSection
                    setPaperText={setPaperText}
                    setAnalysis={setAnalysis}
                />

                <SummaryCard analysis={analysis} />
                <ContributionsCard analysis={analysis} />
                <KeywordsCard analysis={analysis} />

                <QuestionSection paperText={paperText} />

                <PromptComparison
                    paperText={paperText}
                    comparison={comparison}
                    setComparison={setComparison}
                />
            </main>
        </div>
    );
}

export default App;