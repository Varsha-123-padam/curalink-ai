const axios = require("axios");

async function fetchTrials(disease) {
  try {
    const url = `https://clinicaltrials.gov/api/v2/studies?query.cond=${disease}&pageSize=10&format=json`;

    const res = await axios.get(url);

    return res.data.studies.map(trial => ({
      title: trial.protocolSection.identificationModule.briefTitle,
      status: trial.protocolSection.statusModule.overallStatus,
      source: "ClinicalTrials"
    }));
  } catch (err) {
    console.log("Trials error:", err.message);
    return [];
  }
}

module.exports = fetchTrials;