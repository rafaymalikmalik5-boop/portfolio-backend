require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const cors = require('cors');
const path = require('path');

const productsRouter = require('./routes/products');
const ordersRouter = require('./routes/orders');
const Product = require('./models/Product');
const sampleProducts = require('./seed/sampleProducts');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', app: 'WonderKammer' });
});

app.use('/api/products', productsRouter);
app.use('/api/orders', ordersRouter);

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/wonderkammer';
const USE_MEMORY = (process.env.MONGO_URI || '').toLowerCase() === 'memory' || process.env.USE_IN_MEMORY_DB === '1';
const PORT = process.env.PORT || 3000;

let mongoServer;

async function start() {
  try {
    if (USE_MEMORY) {
      mongoServer = await MongoMemoryServer.create();
      const uri = mongoServer.getUri();
      await mongoose.connect(uri);
      console.log('Connected to in-memory MongoDB');

      const count = await Product.countDocuments();
      if (count === 0) {
        await Product.insertMany(sampleProducts);
        console.log(`Seeded ${sampleProducts.length} products (memory DB)`);
      }
    } else {
      await mongoose.connect(MONGO_URI, {
        serverSelectionTimeoutMS: 5000,
      });
      console.log('Connected to MongoDB');
    }

    app.listen(PORT, () => {
      console.log(`WonderKammer server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

start();

process.on('SIGINT', async () => {
  if (mongoServer) {
    await mongoServer.stop();
  }
  process.exit(0);
});
