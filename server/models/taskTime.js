const mongoose = require('mongoose');

const taskTimeSchema = new mongoose.Schema({
  agentId: mongoose.Schema.Types.ObjectId,
  roleId: mongoose.Schema.Types.ObjectId,
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  quantity: Number,
  startTime: Date,
  finishTime: Date,
  createdAt: Date,
  updatedAt: Date,
});

module.exports = mongoose.model('TaskTime', taskTimeSchema);
