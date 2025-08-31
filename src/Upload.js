import React, { useState, useRef } from "react";

export default function Upload() {
  const [extractedText, setExtractedText] = useState("");
  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState("detailed"); // default mode
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef(null);

  const handleUpload = async (file) => {
    if (!file) return;
    setLoading(true);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("mode", mode);

    try {
      const res = await fetch("https://ArshAgarwal-pdf-summarizer.hf.space/process", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      console.log("Processed:", data);

      setExtractedText(data.extracted_text);
      setSummary(data.summarized_text);
    } catch (err) {
      console.error("Upload failed:", err);
    } finally {
      setLoading(false);
    }
  };

  // Drag & Drop Handlers
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleUpload(e.dataTransfer.files[0]);
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>📄 Upload Document</h2>

      {/* Dropdown for summary mode */}
      <label style={{ marginRight: "10px" }}>Summary Type:</label>
      <select value={mode} onChange={(e) => setMode(e.target.value)}>
        <option value="short">Short (5 bullet points)</option>
        <option value="detailed">Detailed (overview + bullets)</option>
        <option value="study">Study Notes</option>
      </select>

      <br /><br />

      {/* Drag & Drop Zone */}
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => inputRef.current.click()}
        style={{
          border: "2px dashed #007bff",
          borderRadius: "10px",
          padding: "40px",
          textAlign: "center",
          background: dragActive ? "#eaf4ff" : "#f9f9f9",
          cursor: "pointer",
          color: "#555",
        }}
      >
        {dragActive ? "⬇ Drop your file here ⬇" : "📂 Drag & Drop your file here or Click to Upload"}
      </div>

      {/* Hidden file input (fallback) */}
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.jpg,.jpeg,.png"
        style={{ display: "none" }}
        onChange={(e) => handleUpload(e.target.files[0])}
      />

      {loading && <p>⏳ Processing...</p>}

      {extractedText && (
        <div style={{ marginTop: "20px" }}>
          <h3>📌 Extracted Text:</h3>
          <pre style={{ whiteSpace: "pre-wrap" }}>{extractedText}</pre>
        </div>
      )}

      {summary && (
        <div style={{ marginTop: "20px" }}>
          <h3>✨ Summary ({mode}):</h3>
          <pre style={{ whiteSpace: "pre-wrap" }}>{summary}</pre>
        </div>
      )}
    </div>
  );
}
