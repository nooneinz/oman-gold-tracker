const { getAllPrices, send, ALLOWED_KARATS } = require('../_lib/gold');

// GET /api/goldprices            -> all karats
// GET /api/goldprices?karat=21   -> only that karat (array of one)
module.exports = async (req, res) => {
  const raw = req.query && req.query.karat;
  if (raw !== undefined) {
    const karat = Number(raw);
    if (!ALLOWED_KARATS.includes(karat)) {
      return res.status(400).json({ title: 'Karat must be one of 18, 21, 22, 24.', status: 400 });
    }
    const price = (await getAllPrices()).find((p) => p.karat === karat);
    return price ? send(res, 200, [price]) : res.status(404).json({ status: 404 });
  }
  return send(res, 200, await getAllPrices());
};
