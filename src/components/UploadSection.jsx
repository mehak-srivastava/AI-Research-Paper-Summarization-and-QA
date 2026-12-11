import { useState, useRef } from "react";
import { uploadPaper, analyzePaper } from "../services/api";
import LoadingSpinner from "./LoadingSpinner";

function UploadSection({ setPaperText, setAnalysis }) {
    const [selectedFile, setSelectedFile] = useState(null);
    const [status, setStatus] = useState(null); // { type: 'info'|'success'|'error', text: string }
    const [loading, setLoading] = useState(false);
    const [dragging, setDragging] = useState(false);
    const inputRef = useRef(null);

    const handleFile = (file) => {
        if (!file) return;
        if (!file.name.toLowerCase().endsWith(".pdf")) {
            setStatus({ type: "error", text: "Only PDF files are supported." });
            return;
        }
        setSelectedFile(file);
        setStatus(null);
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        setDragging(true);
    };

    const handleDragLeave = () => setDragging(false);

    const handleDrop = (e) => {
        e.preventDefault();
        setDragging(false);
        handleFile(e.dataTransfer.files[0]);
    };

    const handleUpload = async () => {
        if (!selectedFile) {
            setStatus({ type: "error", text: "Please select a PDF first." });
            return;
        }

        try {
            setLoading(true);
            setStatus({ type: "info", text: "Uploading and extracting text…" });

            const uploadData = await uploadPaper(selectedFile);
            setPaperText(uploadData.content);
            setAnalysis(null);

            setStatus({ type: "info", text: "Analyzing with Gemini AI…" });

            const analysisData = await analyzePaper(uploadData.content);
            setAnalysis(analysisData);

            setStatus({ type: "success", text: `✅ "${uploadData.filename}" analyzed — ${uploadData.char_count.toLocaleString()} characters extracted.` });
        } catch (error) {
            console.error(error);
            setStatus({ type: "error", text: `❌ ${error.message}` });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="card">
            <div className="card-header">
                <div className="card-icon">📄</div>
                <div className="card-title">Upload Research Paper</div>
            </div>

            <div
                className={`drop-zone ${dragging ? "dragging" : ""}`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => !loading && inputRef.current?.click()}
            >
                <input
                    ref={inputRef}
                    type="file"
                    accept=".pdf"
                    onChange={(e) => handleFile(e.target.files[0])}
                    style={{ display: "none" }}
                    id="pdf-upload-input"
                />
                <span className="drop-zone-icon">📂</span>
                <div className="drop-zone-text">
                    {dragging ? "Drop it here!" : "Drag & drop your PDF here"}
                </div>
                <div className="drop-zone-hint">or click to browse • PDF only</div>
            </div>

            {selectedFile && (
                <div className="selected-file">
                    📎 {selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)
                </div>
            )}

            <div className="upload-actions">
                <button
                    id="upload-analyze-btn"
                    className="btn btn-primary"
                    onClick={handleUpload}
                    disabled={loading || !selectedFile}
                >
                    {loading ? "Processing…" : "Upload & Analyze"}
                </button>

                {selectedFile && !loading && (
                    <button
                        className="btn btn-ghost"
                        onClick={() => { setSelectedFile(null); setStatus(null); }}
                    >
                        Clear
                    </button>
                )}
            </div>

            {loading && <LoadingSpinner message={status?.text || "Processing…"} />}

            {!loading && status && (
                <div className={`status-message ${status.type}`}>
                    {status.text}
                </div>
            )}
        </div>
    );
}

export default UploadSection;