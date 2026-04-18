const express = require("express");
const router = express.Router();

const axios = require("axios");

const expandQuery = require("../utils/queryExpansion");
const fetchOpenAlex = require("../services/openalex");
const fetchPubMed = require("../services/pubmed");
const fetchTrials = require("../services/trials");
const rankResults = require("../utils/ranking");
const generateAnswer = require("../services/llm");


// ================== SMART FILTER ==================
function filterByDisease(data, disease) {
  if (!data || !Array.isArray(data)) return [];

  const diseaseWords = disease.toLowerCase().split(" ");

  return data.filter(item => {
    const text = (
      (item.title || "") +
      " " +
      (item.abstract || "")
    ).toLowerCase();

    // 🔥 improved matching (more flexible)
    return diseaseWords.some(word => text.includes(word));
  });
}


// ================== SEARCH API ==================
router.post("/", async (req, res) => {
  try {
    const { disease, query, location } = req.body;

    console.log("🚀 Request received");

    const expandedQuery = expandQuery(disease, query, location);
    console.log("STEP 1 - Expanded Query:", expandedQuery);

    // ================== DATA FETCH ==================
    const openalexData = await Promise.race([
      fetchOpenAlex(expandedQuery),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error("OpenAlex timeout")), 10000)
      )
    ]);
    console.log("STEP 2 - OpenAlex done");

    const pubmedData = await Promise.race([
      fetchPubMed(expandedQuery),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error("PubMed timeout")), 10000)
      )
    ]);
    console.log("STEP 3 - PubMed done");

    const trialsData = await Promise.race([
      fetchTrials(disease),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error("Trials timeout")), 10000)
      )
    ]);
    console.log("STEP 4 - Trials done");


    // ================== CLEAN + FALLBACK ==================
    const filteredOpenAlex = filterByDisease(openalexData, disease);
    const filteredPubMed = filterByDisease(pubmedData, disease);

    // 🔥 fallback if filter removes too much data
    const combined =
      filteredOpenAlex.length + filteredPubMed.length > 0
        ? [...filteredOpenAlex, ...filteredPubMed]
        : [...(openalexData || []), ...(pubmedData || [])];

    // ================== RANKING ==================
    const ranked = rankResults(combined || []);

    console.log("STEP 5 - Ranking done");

    // ================== AI RESPONSE ==================
    const aiResponse = await generateAnswer(
      disease,
      query,
      ranked,
      trialsData
    );

    console.log("STEP 6 - AI done");

    res.json({
      aiResponse,
      research: ranked.slice(0, 8), // 🔥 limit for UI clarity
      trials: trialsData
    });

    console.log("✅ Response sent");

  } catch (error) {
    console.error("❌ ERROR OCCURRED:", error.message);

    res.status(500).json({
      error: "Something went wrong",
      details: error.message
    });
  }
});


// ================== CHAT API ==================
router.post("/chat", async (req, res) => {
  try {
    console.log("💬 Chat request received");

    const { message, history = [], location = "India" } = req.body;

    const formattedHistory = (history || []).map(h => ({
      role: h.role === "ai" ? "assistant" : "user",
      content: h.text
    }));

    const response = await axios.post(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        model: "openai/gpt-3.5-turbo",
        messages: [
          {
            role: "system",
            content: `You are a medical AI assistant. Always respond with safe, structured medical guidance based on ${location}.`
          },
          ...formattedHistory,
          {
            role: "user",
            content: message
          }
        ]
      },
      {
        headers: {
          "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "http://localhost:3000",
          "X-Title": "CuraLink AI"
        }
      }
    );

    res.json({
      reply: response.data.choices[0].message.content
    });

  } catch (err) {
    console.error("❌ FULL CHAT ERROR:", err.response?.data || err.message);

    res.status(500).json({
      reply: "Chat failed"
    });
  }
});

module.exports = router;