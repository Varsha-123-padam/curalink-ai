const axios = require("axios");

async function fetchPubMed(query) {
  try {
    const searchUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=${query}&retmax=10&retmode=json`;

    const idsRes = await axios.get(searchUrl);
    const ids = idsRes.data.esearchresult.idlist;

    return ids.map(id => ({
      title: `PubMed Article ${id}`,
      summary: "Abstract not fetched",
      year: 2023,
      source: "PubMed",
      url: `https://pubmed.ncbi.nlm.nih.gov/${id}`
    }));
  } catch (err) {
    console.log("PubMed error:", err.message);
    return [];
  }
}

module.exports = fetchPubMed;