function expandQuery(disease, query, location) {
  return {
    mainQuery: `${query} ${disease}`,
    disease,
    fullQuery: `${disease} AND ${query}`,
    location
  };
}

module.exports = expandQuery;