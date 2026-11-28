const axios = require('axios');

// Read at call-time so .env changes don't require a code redeploy
function getConfig() {
  const url = (process.env.JUDGE0_API_URL || 'https://ce.judge0.com').replace(/\/$/, '');
  const key  = process.env.JUDGE0_API_KEY  || '';
  const host = process.env.JUDGE0_API_HOST || '';
  return { url, key, host };
}

function buildHeaders() {
  const { key, host } = getConfig();
  const headers = { 'Content-Type': 'application/json' };

  // Only attach RapidAPI headers when a real key is configured
  if (key && key !== 'your_rapidapi_key_here') {
    headers['X-RapidAPI-Key']  = key;
    headers['X-RapidAPI-Host'] = host;
  }

  return headers;
}

async function getLanguages() {
  const { url } = getConfig();
  const response = await axios.get(`${url}/languages`, {
    headers: buildHeaders(),
    timeout: 10000,
  });
  return response.data;
}

async function submitCode(sourceCode, languageId, stdin) {
  const { url } = getConfig();

  const payload = {
    source_code:    sourceCode,
    language_id:    parseInt(languageId),
    stdin:          stdin || '',
    cpu_time_limit: 10,
    wall_time_limit:15,
    memory_limit:   128000,
    stack_limit:    64000,
  };

  const response = await axios.post(
    `${url}/submissions?base64_encoded=false&wait=false`,
    payload,
    {
      headers: buildHeaders(),
      timeout: 15000,
    }
  );

  if (!response.data?.token) {
    throw new Error('Judge0 did not return a submission token. Response: ' + JSON.stringify(response.data));
  }

  return response.data.token;
}

async function getSubmission(token) {
  const { url } = getConfig();
  const response = await axios.get(
    `${url}/submissions/${token}?base64_encoded=false&fields=status,stdout,stderr,compile_output,message,time,memory,exit_code`,
    {
      headers: buildHeaders(),
      timeout: 10000,
    }
  );
  return response.data;
}

async function pollSubmission(token, maxAttempts = 20, intervalMs = 1500) {
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const result    = await getSubmission(token);
    const statusId  = result.status?.id;

    // 1 = In Queue, 2 = Processing — keep waiting
    if (statusId !== 1 && statusId !== 2) {
      return result;
    }

    await new Promise(resolve => setTimeout(resolve, intervalMs));
  }

  throw new Error('Execution timed out waiting for Judge0 response.');
}

module.exports = { getLanguages, submitCode, pollSubmission, getSubmission };
