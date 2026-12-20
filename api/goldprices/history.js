const { getHistory, send } = require('../_lib/gold');

// GET /api/goldprices/history -> 30 daily points, last point = live price
module.exports = async (_req, res) => send(res, 200, await getHistory());
