const SERVICES = {
  pr: { base: 'https://paste.rs/', suffix: '' },
  dp: { base: 'https://dpaste.com/', suffix: '.txt' },
};

module.exports = async (req, res) => {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Access-Control-Allow-Origin', '*');

  const src = String(req.query.src || '').trim();
  const match = src.match(/^(pr|dp)_([A-Za-z0-9]+)$/);

  if (!match) {
    return res.status(400).send('-- MARAWAN: invalid or missing source');
  }

  const [, serviceKey, remoteId] = match;
  const service = SERVICES[serviceKey];

  try {
    const response = await fetch(
      `${service.base}${remoteId}${service.suffix}`,
      { signal: AbortSignal.timeout(10000) }
    );

    if (!response.ok) {
      return res.status(502).send(`-- MARAWAN: source returned HTTP ${response.status}`);
    }

    const code = await response.text();
    return res.status(200).send(code);
  } catch (error) {
    return res.status(502).send(`-- MARAWAN: ${error.message}`);
  }
};
