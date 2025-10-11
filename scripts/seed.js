require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('../src/models/Product');
const sampleProducts = require('../src/seed/sampleProducts');
const { MongoMemoryServer } = require('mongodb-memory-server');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/wonderkammer';
const USE_MEMORY = (process.env.MONGO_URI || '').toLowerCase() === 'memory' || process.env.USE_IN_MEMORY_DB === '1';

async function run() {
  let mongoServer;
  if (USE_MEMORY) {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await mongoose.connect(uri);
  } else {
    await mongoose.connect(MONGO_URI);
  }

  await Product.deleteMany({});

  await Product.insertMany(sampleProducts);
  console.log('Seeded products:', sampleProducts.length);
  await mongoose.disconnect();
  if (mongoServer) await mongoServer.stop();
}

run().catch((e) => { console.error(e); process.exit(1); });
