export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();

  const pnr = String((req.query && req.query.pnr) || '').trim();
  if (!/^\d{10}$/.test(pnr)) return res.status(400).json({ success: false, error: 'PNR must be 10 digits' });

  const key = process.env.RAILKIT_KEY;
  if (!key) return res.status(500).json({ success: false, error: 'RAILKIT_KEY is not set on the server' });

  try {
    const mod = await import('railkit');
    const rk = mod.default && mod.default.configure ? mod.default : mod;
    rk.configure(key);
    const data = await rk.checkPNRStatus(pnr);
    return res.status(200).json(data || {});
  } catch (e) {
    return res.status(502).json({ success: false, error: String((e && e.message) || e) });
  }
}
