const mongoose = require('mongoose');
const schema = mongoose.Schema;

const ProductSchema = new mongoose.Schema({
    product_name: { type: String, unique: true }, 
    description: String,
    image: String,
    document: String,
    product_price: Number,
    roles: [{ type: mongoose.Schema.Types.ObjectId, ref: 'roles' }], 
    parameters: [{ type: mongoose.Schema.Types.ObjectId, ref: 'parameters' }], 
}, {
    timestamps: true,
});

const ProductModel = mongoose.model("Product", ProductSchema);
module.exports = ProductModel;
