// Backend URL. Override by setting VITE_API_URL in frontend/.env
export const BASE_URL = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8000").replace(/\/$/, "");

/** Parse error detail from a FastAPI error response */
async function parseError(response) {
    try {
        const data = await response.json();
        return typeof data.detail === "string" ? data.detail : `Request failed (HTTP ${response.status})`;
    } catch {
        return `Request failed (HTTP ${response.status})`;
    }
}

async function postForm(path, fields) {
    const formData = new FormData();
    for (const [key, value] of Object.entries(fields)) formData.append(key, value);

    let response;
    try {
        response = await fetch(`${BASE_URL}${path}`, { method: "POST", body: formData });
    } catch {
        throw new Error(`Cannot reach the backend at ${BASE_URL}. Is it running?`);
    }
    if (!response.ok) throw new Error(await parseError(response));
    return response.json();
}

// Check that the backend is running
export async function checkHealth() {
    const response = await fetch(`${BASE_URL}/health`);
    return response.json();
}

// Upload PDF and extract text
export const uploadPaper = (file) => postForm("/upload", { file });

// Analyze paper (summary + contributions + keywords)
export const analyzePaper = (text) => postForm("/analyze", { text });

// Ask a question about the paper
export const askQuestion = (text, question) => postForm("/ask", { text, question });

// Compare prompt strategies
export const comparePrompts = (text) => postForm("/compare-prompts", { text });
