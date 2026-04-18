const axios = require("axios");

async function generateAnswer(disease, query, research, trials) {
  try {
    const topResearch = (research || [])
      .slice(0, 5)
      .map(r => `- ${r.title}`)
      .join("\n");

    const topTrials = (trials || [])
      .slice(0, 5)
      .map(t => `- ${t.title}`)
      .join("\n");

    const prompt = `
You are a world-class medical AI research assistant.

You MUST follow this format strictly:

## 🧠 Overview
Explain the disease and context in simple terms.

## 🔬 Key Insights
- Use bullet points
- Based on research papers

## 🧪 Clinical Trials Summary
- Based on real trials
- Mention what is being tested

## 📌 Simple Conclusion
Give safe, short medical summary.

---

Disease: ${disease}
Query: ${query}

---

Research Papers:
${topResearch}

---

Clinical Trials:
${topTrials}
`;

    const response = await axios.post(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        model: "openai/gpt-3.5-turbo",
        messages: [
          {
            role: "system",
            content:
              "You are a precise medical research assistant. Always respond in clean Markdown format with headings and bullet points."
          },
          {
            role: "user",
            content: prompt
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

    return response.data.choices[0].message.content;

  } catch (err) {
    console.log("❌ LLM error:", err.response?.data || err.message);

    // 🔥 SAFE FALLBACK (NEVER BREAK UI)
    return `
## 🧠 Overview
AI service temporarily unavailable.

## 🔬 Key Insights
- Backend is working correctly
- API model may be overloaded or rate-limited

## 🧪 Clinical Trials Summary
- Research data is still available

## 📌 Simple Conclusion
Please retry in a few seconds.
`;
  }
}

module.exports = generateAnswer;