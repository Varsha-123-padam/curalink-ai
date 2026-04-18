function rankResults(results) {
  return results
    .filter(r => r.title)
    .sort((a, b) => (b.year || 0) - (a.year || 0))
    .slice(0, 6);
}

module.exports = rankResults;