const axios = require("axios");

async function fetchOpenAlex(query) {
  try {
    const url = `https://api.openalex.org/works?search=${query}&per-page=20`;

    const res = await axios.get(url);

    return res.data.results.map(item => ({
      title: item.title,
      summary: item.abstract || "No summary available",
      year: item.publication_year,
      source: "OpenAlex",
      url: item.id
    }));
  } catch (err) {
    console.log("OpenAlex error:", err.message);
    return [];
  }
}

module.exports = fetchOpenAlex;