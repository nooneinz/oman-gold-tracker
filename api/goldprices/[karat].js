const { getAllPrices, send, ALLOWED_KARATS } = require('../_lib/gold');

// GET /api/goldprices/21 -> single karat object
module.exports = async (req, res) => {
  const karat = Number(req.query.karat);
  if (!ALLOWED_KARATS.includes(karat)) {
    return res.status(400).json({ title: 'Karat must be one of 18, 21, 22, 24.', status: 400 });
  }
  const price = (await getAllPrices()).find((p) => p.karat === karat);
  return price ? send(res, 200, price) : res.status(404).json({ status: 404 });
};
