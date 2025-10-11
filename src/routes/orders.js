const express = require('express');
const Order = require('../models/Order');
const Product = require('../models/Product');

const router = express.Router();

// POST /api/orders
router.post('/', async (req, res) => {
  try {
    const { items, email } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Items are required' });
    }

    // Validate items and compute total from DB to avoid manipulation
    const productIds = items.map(i => i.productId);
    const products = await Product.find({ _id: { $in: productIds } });
    const productMap = new Map(products.map(p => [String(p._id), p]));

    let totalCents = 0;
    const normalizedItems = [];

    for (const item of items) {
      const product = productMap.get(String(item.productId));
      if (!product) return res.status(400).json({ error: 'Invalid product in cart' });
      const quantity = Math.max(1, Number(item.quantity || 1));
      if (product.inventory < quantity) {
        return res.status(400).json({ error: `Insufficient inventory for ${product.title}` });
      }
      totalCents += product.priceCents * quantity;
      normalizedItems.push({
        productId: product._id,
        title: product.title,
        quantity,
        priceCents: product.priceCents,
        imageUrl: product.imageUrl,
      });

      // reduce inventory
      product.inventory -= quantity;
      await product.save();
    }

    const order = await Order.create({ items: normalizedItems, email, totalCents, status: 'paid' });
    res.status(201).json(order);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create order' });
  }
});

module.exports = router;
