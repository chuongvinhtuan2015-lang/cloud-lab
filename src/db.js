const mongoose = require('mongoose');

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function connectDB(uri, maxRetries = 5, initialDelayMs = 1000) {
  if (mongoose.connection.readyState === 1) return;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 5000,
      });
      console.log('Đã kết nối MongoDB Atlas');
      return;
    } catch (error) {
      if (attempt === maxRetries) {
        console.error(`Kết nối MongoDB thất bại sau ${maxRetries} lần thử:`, error.message);
        throw error;
      }

      // Tính toán thời gian chờ theo cấp số nhân: 1s -> 2s -> 4s -> 8s...
      const delay = initialDelayMs * Math.pow(2, attempt - 1);
      console.warn(
        `Kết nối MongoDB thất bại (lần ${attempt}/${maxRetries}): ${error.message}. Thử lại sau ${delay / 1000}s...`
      );
      await sleep(delay);
    }
  }
}

module.exports = { connectDB };