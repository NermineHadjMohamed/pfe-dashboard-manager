const mongoose = require('mongoose')
const Schema = mongoose.Schema;

const OrderSchema = new mongoose.Schema({
        userId: { type: Schema.Types.ObjectId, ref: 'users' },
        products:[
            {
                product:{
                    type: mongoose.Schema.Types.ObjectId,
                    ref:"Product",
                    required:true

                },
                amount: {
                    type: Number,
                    required: true
                },
                quantity:{
                    type: Number,
                    required:true
                }
            }
        ],
        grandTotal:{
            type:Number,
            required: true
        },
        orderStatus:{
            type:String,
            required: true
        },
        transactionId:{
            type: String
        }
    }, {timestamps: true})

const OrderModel= mongoose.model("orders",OrderSchema)
module.exports = OrderModel