const app = require('../src/app');
const { connectDB } = require('../src/db');

let ready;

module.exports = async (req, res) => {
  ready ??= connectDB(process.env.MONGODB_URI, 1).catch((err) => {
    ready = undefined; 
    console.error('MongoDB connection failed:', err.message);
  });
  await ready;
  return app(req, res);
};