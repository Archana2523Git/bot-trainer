import { useState, useRef, useEffect } from "react";
import API from "./api";
import "./App.css";

function App() {

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("chat");

  const [batchInput, setBatchInput] = useState("");
  const [batchResults, setBatchResults] = useState([]);
  const [batchLoading, setBatchLoading] = useState(false);

  const chatEndRef = useRef(null);

  // ------------------- CHAT -------------------

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMessage = { sender: "user", text: input };
    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    const start = performance.now();

    try {
      const res = await API.post("/chat", {
        message: input
      });

      const end = performance.now();

      const botMessage = {
        sender: "bot",
        text: res.data.response || "No response",
        intent: res.data.intent || "unknown",
        confidence: res.data.confidence || 0,
        time: ((end - start) / 1000).toFixed(2)
      };

      setMessages(prev => [...prev, botMessage]);

    } catch (error) {
      setMessages(prev => [
        ...prev,
        { sender: "bot", text: "⚠️ Backend not connected." }
      ]);
    }

    setLoading(false);
  };

  // ------------------- BATCH (Parallel Execution) -------------------

  const runBatch = async () => {
    if (!batchInput.trim()) return;

    const queries = batchInput.split("\n").filter(q => q.trim() !== "");
    setBatchLoading(true);
    setBatchResults([]);

    try {
      const requests = queries.map(query =>
        API.post("/chat", { message: query })
      );

      const responses = await Promise.all(requests);

      const results = responses.map((res, index) => ({
        query: queries[index],
        response: res.data.response || "No response",
        intent: res.data.intent || "unknown",
        confidence: res.data.confidence || 0
      }));

      setBatchResults(results);

    } catch (error) {
      console.error(error);
    }

    setBatchLoading(false);
  };

  // Auto scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // ------------------- UI -------------------

  return (
    <div className="app-layout">

      {/* Sidebar */}
      <div className="sidebar">
        <h2>🤖 NLU Engine</h2>
        <button onClick={() => setActiveTab("chat")}>Chat</button>
        <button onClick={() => setActiveTab("batch")}>Batch</button>
        <button onClick={() => setActiveTab("history")}>History</button>
      </div>

      <div className="main-content">

        {/* CHAT TAB */}
        {activeTab === "chat" && (
          <div className="chat-box">

            <div className="header">
              <div>NLU Chatbot</div>
              <button onClick={() => setMessages([])}>Clear</button>
            </div>

            <div className="messages">
              {messages.map((msg, index) => (
                <div key={index} className={`message ${msg.sender}`}>
                  <div>{msg.text}</div>
                  {msg.sender === "bot" && (
                    <div className="meta">
                      Intent: {msg.intent} | Confidence: {(msg.confidence * 100).toFixed(1)}%
                      {msg.time && ` | Time: ${msg.time}s`}
                    </div>
                  )}
                </div>
              ))}

              {loading && (
                <div className="message bot">Typing...</div>
              )}

              <div ref={chatEndRef}></div>
            </div>

            <div className="input-area">
              <input
                type="text"
                placeholder="Ask anything..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              />
              <button onClick={sendMessage}>Send</button>
            </div>

          </div>
        )}

        {/* BATCH TAB */}
        {activeTab === "batch" && (
          <div className="feature-panel">

            <h2>📊 Batch Testing</h2>

            <textarea
              rows="6"
              placeholder="Enter multiple queries (one per line)"
              value={batchInput}
              onChange={(e) => setBatchInput(e.target.value)}
            />

            <button onClick={runBatch} disabled={batchLoading}>
              {batchLoading ? "Running..." : "Run Batch"}
            </button>

            <div style={{ marginTop: "20px" }}>
              {batchResults.map((item, index) => (
                <div key={index} className="message bot">
                  <div><strong>Query:</strong> {item.query}</div>
                  <div><strong>Response:</strong> {item.response}</div>
                  <div className="meta">
                    Intent: {item.intent} | Confidence: {(item.confidence * 100).toFixed(1)}%
                  </div>
                </div>
              ))}
            </div>

          </div>
        )}

        {/* HISTORY TAB */}
        {activeTab === "history" && (
          <div className="feature-panel">
            <h2>📜 Chat History</h2>
            <p>(Persistent storage can be added next if needed.)</p>
          </div>
        )}

      </div>
    </div>
  );
}

export default App;