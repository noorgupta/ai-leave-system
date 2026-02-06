const mongoose =require("mongoose");

const userSchema=new mongoose.Schema(
    {
    name:{
        type:String,
        required:true,
        trim:true,
    },
    email:{
        type:String,
        required:true,
        unique:true,
        lowercase:true,
    },
    password:{
        required:true,
        type:String,
    },
    role:{
        type:String,
        required:true,
        enum:["student","mentor"],
    },
    batch:{
        type:String,
        required:function(){
            return this.role==="student";
        },
    },
    }, 
    {timestamps:true});

    module.exports =mongoose.model("User",userSchema);