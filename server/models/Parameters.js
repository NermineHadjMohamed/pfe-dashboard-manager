const mongoose = require('mongoose')

const ParameterSchema = new mongoose.Schema({
    parameter_name:String,
    parameter_value:String,
   
},{
    timestamps:true
}
) 
const ParameterModel= mongoose.model("parameters",ParameterSchema)
module.exports = ParameterModel