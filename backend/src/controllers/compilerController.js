const judge0 = require('../services/judge0Service');

// Official Judge0 CE language IDs — used as fallback when API key is missing/invalid
const FALLBACK_LANGUAGES = [
  { id: 71,  name: 'Python (3.8.1)' },
  { id: 62,  name: 'Java (OpenJDK 13.0.1)' },
  { id: 63,  name: 'JavaScript (Node.js 12.14.0)' },
  { id: 74,  name: 'TypeScript (3.7.4)' },
  { id: 54,  name: 'C++ (GCC 9.2.0)' },
  { id: 50,  name: 'C (GCC 9.2.0)' },
  { id: 51,  name: 'C# (Mono 6.6.0.161)' },
  { id: 60,  name: 'Go (1.13.5)' },
  { id: 68,  name: 'PHP (7.4.1)' },
  { id: 72,  name: 'Ruby (2.7.0)' },
  { id: 78,  name: 'Kotlin (1.3.70)' },
  { id: 73,  name: 'Rust (1.40.0)' },
];

async function healthCheck(req, res) {
  res.json({ status: 'ok', message: 'CodeBox backend is running' });
}

async function getLanguages(req, res) {
  const apiKey = process.env.JUDGE0_API_KEY || '';

  // No key configured — return fallback immediately, no network call
  if (!apiKey || apiKey === 'your_rapidapi_key_here') {
    console.log('No Judge0 API key set — returning built-in language list.');
    return res.json(FALLBACK_LANGUAGES);
  }

  try {
    const languages = await judge0.getLanguages();
    res.json(languages);
  } catch (err) {
    console.error('Failed to fetch languages from Judge0, using fallback:', err.message);
    // Degrade gracefully — return the known-good list rather than a 502
    res.json(FALLBACK_LANGUAGES);
  }
}

async function executeCode(req, res) {
  const { source_code, language_id, stdin } = req.body;

  if (!source_code || source_code.trim() === '') {
    return res.status(400).json({ error: 'Source code is required.' });
  }

  if (!language_id) {
    return res.status(400).json({ error: 'Language ID is required.' });
  }

  if (typeof language_id !== 'number' && isNaN(parseInt(language_id))) {
    return res.status(400).json({ error: 'Language ID must be a valid number.' });
  }

  if (source_code.length > 65535) {
    return res.status(400).json({ error: 'Source code exceeds maximum allowed size (64KB).' });
  }

  try {
    const token = await judge0.submitCode(source_code, language_id, stdin);
    res.json({ token });
  } catch (err) {
    console.error('Code submission error:', err.message);

    if (err.response?.status === 401 || err.response?.status === 403) {
      return res.status(502).json({ error: 'Judge0 API authentication failed. Check your API key in backend/.env' });
    }
    if (err.response?.status === 429) {
      return res.status(429).json({ error: 'Judge0 rate limit hit. Wait a moment and try again.' });
    }
    if (err.code === 'ECONNREFUSED' || err.code === 'ENOTFOUND' || err.code === 'ETIMEDOUT') {
      return res.status(502).json({ error: 'Cannot reach Judge0 API. Check your internet connection and JUDGE0_API_URL in backend/.env' });
    }

    res.status(502).json({ error: 'Execution failed: ' + err.message });
  }
}

async function getResult(req, res) {
  const { token } = req.params;

  if (!token || token.length < 10) {
    return res.status(400).json({ error: 'Invalid submission token.' });
  }

  try {
    const result = await judge0.pollSubmission(token);
    res.json(result);
  } catch (err) {
    console.error('Polling error:', err.message);
    res.status(502).json({ error: 'Failed to retrieve execution result. ' + err.message });
  }
}

module.exports = { healthCheck, getLanguages, executeCode, getResult };
