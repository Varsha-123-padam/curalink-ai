import ReactMarkdown from "react-markdown";
import { useState } from "react";
import "./App.css";

function App() {
  const [patientName, setPatientName] = useState("");   // ✅ NEW
  const [disease, setDisease] = useState("");
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  const [chat, setChat] = useState("");
  const [chatHistory, setChatHistory] = useState([]);

  // 🔍 SEARCH
  const handleSearch = async () => {
    setLoading(true);
    setData(null);
    setChatHistory([]);

    try {
      const res = await fetch("http://localhost:5000/api/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          patientName,   // ✅ NEW ADDED
          disease,
          query,
          location
        }),
      });

      const result = await res.json();
      setData(result);

      setChatHistory([
        { role: "ai", text: result.aiResponse }
      ]);

    } catch (err) {
      console.log(err);
    }

    setLoading(false);
  };

  // 💬 CHAT
  const handleChat = async () => {
    if (!chat) return;

    const newHistory = [...chatHistory, { role: "user", text: chat }];
    setChatHistory(newHistory);

    try {
      const res = await fetch("http://localhost:5000/api/search/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: chat,
          history: newHistory,
          location,
          patientName // ✅ optional but powerful for hackathon
        }),
      });

      const result = await res.json();

      setChatHistory([
        ...newHistory,
        { role: "ai", text: result.reply },
      ]);

    } catch (err) {
      console.log(err);
    }

    setChat("");
  };

  return (
    <div className="container">

      {/* HEADER */}
      <div className="header">
        <h1>🧠 CuraLink AI</h1>
        <p>AI-Powered Medical Research Assistant</p>
      </div>

      {/* INPUTS */}
      <div className="form">

        {/* 👇 NEW PATIENT NAME INPUT */}
        <input
          placeholder="Patient Name (e.g. John)"
          value={patientName}
          onChange={(e) => setPatientName(e.target.value)}
        />

        <input
          placeholder="Disease (e.g. lung cancer)"
          value={disease}
          onChange={(e) => setDisease(e.target.value)}
        />

        <input
          placeholder="Query (e.g. latest treatment)"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />

        <input
          placeholder="Location (e.g. India)"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
        />

        <button onClick={handleSearch}>
          🔍 Search Insights
        </button>
      </div>

      {/* LOADING */}
      {loading && (
        <p className="loading">⏳ Generating AI insights...</p>
      )}

      {/* RESULTS */}
      {data && (
        <div className="results">

          {/* 💬 AI CHAT */}
          <div className="card ai">
            <h2>💬 AI Conversation</h2>

            <div className="chat-history">
              {chatHistory.map((msg, i) => (
                <div key={i} className={`chat ${msg.role}`}>
                  <ReactMarkdown>{msg.text}</ReactMarkdown>
                </div>
              ))}
            </div>

            <div className="chat-input">
              <input
                value={chat}
                onChange={(e) => setChat(e.target.value)}
                placeholder="Ask follow-up..."
              />
              <button onClick={handleChat}>Send</button>
            </div>
          </div>

          {/* 📚 RESEARCH */}
          <div className="card">
            <h2>📚 Research Papers</h2>

            {data.research?.length > 0 ? (
              data.research.map((r, i) => (
                <div className="item" key={i}>
                  <p className="title">{r.title}</p>

                  {/* ✅ FIXED LINK HANDLING */}
                  <a
                    href={r.url || `https://pubmed.ncbi.nlm.nih.gov/${r.id}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    View Paper →
                  </a>
                </div>
              ))
            ) : (
              <p>No research found</p>
            )}
          </div>

          {/* 🧪 TRIALS */}
          <div className="card">
            <h2>🧪 Clinical Trials</h2>

            {data.trials?.length > 0 ? (
              data.trials.map((t, i) => (
                <div className="item" key={i}>
                  <p className="title">{t.title}</p>
                  <span className={`badge ${t.status?.toLowerCase()}`}>
                    {t.status}
                  </span>
                </div>
              ))
            ) : (
              <p>No trials found</p>
            )}
          </div>

        </div>
      )}
    </div>
  );
}

export default App;