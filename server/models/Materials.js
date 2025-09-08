const mongoose = require('mongoose')

const MaterialSchema = new mongoose.Schema({
    name:String,
    quantity:Number,
    description:String
},{
    timestamps:true
}
) 
const MaterialModel= mongoose.model("materials",MaterialSchema)
module.exports = MaterialModel