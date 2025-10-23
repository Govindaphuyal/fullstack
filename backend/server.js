import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import multer from "multer";
const upload = multer({ dest: "uploads/" });
const app = express();
import { v2 as cloudinary } from "cloudinary";
import bcrypt  from 'bcrypt';
import jwt from 'jsonwebtoken';

// cloud Configuration
cloudinary.config({
  cloud_name: "dvhwyaigd",
  api_key: "647498714828466",
  api_secret: "NZypQy5QNgM-ZJpgvEfDvs0hJ9s", // Click 'View API Keys' above to copy your API secret
});

app.use(express.json());
app.use(
  cors({
    origin: ["http://localhost:3000", "https://fullstack-frqi.onrender.com"],
  })
);
try {
  mongoose.connect(
    "mongodb+srv://localhost:admin123456@cluster0.1gccppg.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0"
  );
  console.log("😍mongodb connected");
} catch (error) {
  console.error("error is created", error);
}
app.get("/", (req, res) => {
  res.send("hi");
});
const categorySchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  imageUrl: { type: String, required: true },
});
const CategoryTable = mongoose.model("CategoryTable", categorySchema);

//Banner Schema
const bannerSchema = new mongoose.Schema({
  imageUrl: { type: String, required: true },
});
//Banner Table
const BannerTable = mongoose.model("BannerTable", bannerSchema);

const productSchema = new mongoose.Schema({
  name:{ type: String, required: true, unique: true },
  description:{ type: String, required: true },
  previousPrice:{type: Number, required: true },
  currentPrice:{type: Number, required: true },
  rating:{type: Number, required: true },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "CategoryTable",
    required: true,
  },
  imageUrl: { type: String, required: true },
});
//product Table
const ProductTable = mongoose.model("ProductTable", productSchema);

//User

const userSchema=new mongoose.Schema({
    fullName:{
        type:String,
        required:true,

    },
    username:{
        type:String,
        required:true,
        unique:true

    },
    contact:{type:Number,required:true,unique:true},
    email:{type:String,required:true,unique:true},
    password:{type:String,required:true},
   role:{type:String,required:true},//admin,user

})
const UserTable=mongoose.model("UserTable",userSchema);
//Category Routes
//create
app.post("/api/category", upload.single("imageUrl"), async (req, res) => {
  try {
    console.log("REQ BODY:", req.body); // Debug log
    console.log("REQ BODY:", req.file); // Debug log

    const categoryAlready = await CategoryTable.findOne({
      name: req.body.name,
    });
    if (categoryAlready) {
      return res.status(409).json({
        success: false,
        data: null,
        msg: "Name already exist",
      });
    }

    // Upload an image
    const uploadResult = await cloudinary.uploader
      .upload(req.file.path)
      .catch((error) => {
        return res.status(500).json({
          success: false,
          data: null,
          msg: "image uplaod fail",
          error: error,
        });
      });

    //multer for holding
    //without multer image not cached so multer is hold
    const newlyCreatedCategory = await CategoryTable.create({
      ...req.body,
      imageUrl: uploadResult.secure_url,
    });
    return res.status(201).json({
      success: true,
      data: newlyCreatedCategory,
      msg: "category saved successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      data: null,
      msg: "something went wrong",
      error: error,
    });
  }
});

//get ALL
app.get("/api/category", async (req, res) => {
  try {
    const allCategory = await CategoryTable.find();
    return res.status(200).json({
      success: true,
      data: allCategory,
      msg: "category fetched successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      data: null,
      msg: "something went wrong",
      error: error,
    });
  }
});
//Get Single
app.get("/api/category/:id", async (req, res) => {
  try {
    const singleCategory = await CategoryTable.findById(req.params.id);
    return res.status(200).json({
      success: true,
      data: singleCategory,
      msg: "single category fetched successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      data: null,
      msg: "something went wrong",
      error: error,
    });
  }
});
//update
app.patch("/api/category/:id",upload.single("imageUrl"), async (req, res) => {
  try {
 if(req.file){
    const uploadResult = await cloudinary.uploader
      .upload(req.file.path)
      .catch((error) => {
        return res.status(500).json({
          success: false,
          data: null,
          msg: "image uplaod fail",
          error: error,
        });
      });
const updateCategory = await CategoryTable.findByIdAndUpdate(
      req.params.id,
      {...req.body, imageUrl: uploadResult.secure_url},
      { new: true }
    );
    return res.status(200).json({
      success: true,
      data: updateCategory,
      msg: "category updated successfully",
    });
 }else{
    const updateCategory = await CategoryTable.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    return res.status(200).json({
      success: true,
      data: updateCategory,
      msg: "category updated successfully",
    });
 }
  } catch (error) {
    return res.status(500).json({
      success: false,
      data: null,
      msg: "something went wrong",
      error: error,
    });
  }
});

app.delete("/api/category/:id", async (req, res) => {
  try {
    const singleCategory = await CategoryTable.findByIdAndDelete(req.params.id);
    return res.status(200).json({
      success: true,
      data: singleCategory,
      msg: "category deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      data: null,
      msg: "something went wrong",
      error: error,
    });
  }
});

//Banner Routes
//create
app.post("/api/banner",upload.single("imageUrl"), async (req, res) => {
  try {
 if(req.file){
    const uploadResult = await cloudinary.uploader
      .upload(req.file.path)
      .catch((error) => {
        return res.status(500).json({
          success: false,
          data: null,
          msg: "image uplaod fail",
          error: error,
        });
      });
const bannerCreated = await BannerTable.create({

    imageUrl: uploadResult.secure_url
}
        
    );
    return res.status(200).json({
      success: true,
      data: bannerCreated,
      msg: "banner saved successfully",
    });
 }else{
    const createBanner = await BannerTable.create(req.body)
      
    return res.status(200).json({
      success: true,
      data: createBanner,
      msg: "banner save successfully",
    });
 }
  } catch (error) {
    return res.status(500).json({
      success: false,
      data: null,
      msg: "something went wrong",
      error: error,
    });
  }
});
//get ALL
app.get("/api/banner", async (req, res) => {
  try {
    const createbanner = await BannerTable.find();
    return res.status(200).json({
      success: true,
      data: createbanner,
      msg: "category fetched successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      data: null,
      msg: "something went wrong",
      error: error,
    });
  }
});
//Get Single
app.get("/api/banner/:id", async (req, res) => {
  try {
    const createbanner = await BannerTable.findById(req.params.id);
    return res.status(200).json({
      success: true,
      data: createbanner,
      msg: "single banner fetched successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      data: null,
      msg: "something went wrong",
      error: error,
    });
  }
});
//update
app.patch("/api/banner/:id",upload.single("imageUrl"), async (req, res) => {
 try {
 if(req.file){
    const uploadResult = await cloudinary.uploader
      .upload(req.file.path)
      .catch((error) => {
        return res.status(500).json({
          success: false,
          data: null,
          msg: "image uplaod fail",
          error: error,
        });
      });
const updateBanner = await BannerTable.findByIdAndUpdate(
      req.params.id,
      {...req.body, imageUrl: uploadResult.secure_url},
      { new: true }
    );
    return res.status(200).json({
      success: true,
      data: updateBanner,
      msg: "category updated successfully",
    });
 }else{
    const updatebanner = await BannerTable.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    return res.status(200).json({
      success: true,
      data: updatebanner,
      msg: "banner updated successfully",
    });
 }
  } catch (error) {
    return res.status(500).json({
      success: false,
      data: null,
      msg: "something went wrong",
      error: error,
    });
  }
});

app.delete("/api/banner/:id", async (req, res) => {

    try {
    const Banner = await BannerTable.findByIdAndDelete(req.params.id);
    return res.status(200).json({
      success: true,
      data: Banner,
      msg: "banner deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      data: null,
      msg: "something went wrong",
      error: error,
    });
  }
});


//Poduct
app.post("/api/product", upload.single("imageUrl"), async (req, res) => {
  try {
    console.log("REQ BODY:", req.body); // Debug log
    console.log("REQ BODY:", req.file); // Debug log

    const categoryAlready = await  ProductTable.findOne({
      name: req.body.name,
    });
    if (categoryAlready) {
      return res.status(409).json({
        success: false,
        data: null,
        msg: "Name already exist",
      });
    }

    // Upload an image
    const uploadResult = await cloudinary.uploader
      .upload(req.file.path)
      .catch((error) => {
        return res.status(500).json({
          success: false,
          data: null,
          msg: "image uplaod fail",
          error: error,
        });
      });

    //multer for holding
    //without multer image not cached so multer is hold
    const newlyCreatedProduct = await  ProductTable.create({
      ...req.body,
      imageUrl: uploadResult.secure_url,
    });
    return res.status(201).json({
      success: true,
      data: newlyCreatedProduct,
      msg: "product saved successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      data: null,
      msg: "something went wrong",
      error: error,
    });
  }
});

//get ALL
app.get("/api/product", async (req, res) => {
  try {
    const allCategory = await  ProductTable.find();
    return res.status(200).json({
      success: true,
      data: allCategory,
      msg: "product fetched successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      data: null,
      msg: "something went wrong",
      error: error,
    });
  }
});
//Get Single
app.get("/api/product/:id", async (req, res) => {
  try {
    const singleProduct = await ProductTable.findById(req.params.id);
    if(!singleProduct){
    return res.status(500).json({
      success: false,
      data: null,
      msg: "not found",
    });
    }
    return res.status(200).json({
      success: true,
      data: singleCategory,
      msg: "single product fetched successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      data: null,
      msg: "something went wrong",
      error: error,
    });
  }
});
//update
app.patch("/api/product/:id",upload.single("imageUrl"), async (req, res) => {
  try {
 if(req.file){
    const uploadResult = await cloudinary.uploader
      .upload(req.file.path)
      .catch((error) => {
        return res.status(500).json({
          success: false,
          data: null,
          msg: "image uplaod fail",
          error: error,
        });
      });
const updateProduct = await  ProductTable.findByIdAndUpdate(
      req.params.id,
      {...req.body, imageUrl: uploadResult.secure_url},
      { new: true }
    );
    return res.status(200).json({
      success: true,
      data: updateProduct,
      msg: "product updated successfully",
    });
 }else{
    const updateProduct = await  ProductTable.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    return res.status(200).json({
      success: true,
      data: updateProduct,
      msg: "product updated successfully",
    });
 }
  } catch (error) {
    return res.status(500).json({
      success: false,
      data: null,
      msg: "something went wrong",
      error: error,
    });
  }
});

app.delete("/api/product/:id", async (req, res) => {
  try {
     await  ProductTable.findByIdAndDelete(req.params.id);
    return res.status(200).json({
      success: true,
      msg: "product deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      data: null,
      msg: "something went wrong",
      error: error,
    });
  }
});
//User Register
app.post('/api/users/register',async(req,res)=>{
    const salt = bcrypt.genSaltSync(10);
const hashPassword = bcrypt.hashSync(req.body.password, salt);
       const existingEmail=await UserTable.findOne({email:req.body.email});
if(existingEmail){
 return res.status(409).json({
      success: false,
      data: null,
      msg: "user email already exist choose another",
    });
}
const existingusername=await UserTable.findOne({username:req.body.username});
if(existingusername){
 return res.status(409).json({
      success: false,
      data: null,
      msg: "user username already exist choose another",
    });
}
const existingcontact=await UserTable.findOne({contact:req.body.contact});
if(existingusername){
 return res.status(409).json({
      success: false,
      data: null,
      msg: "user contact already exist choose another",
    });
}
   const user=await UserTable.create({...req.body,password:hashPassword});
   return res.status(200).json({
      success: true,
      data: user,
      msg: "user save successfully",
    });
})
//login
app.post('/api/users/login',async(req,res)=>{
  try {
    const { email} = req.body;

    // 1. Find user by email
    const user = await UserTable.findOne({ email });
    if (!user) {
      return res.status(401).json({
        success: false,
        msg: "Invalid email or password",
        data:null
      });
    }
      // 2. Compare password
    
  const hashpassword= await bcrypt.compare(req.body.password, user.password);
   console.log(hashpassword)
   if(!hashpassword){
    return res.status(200).json({
      success: false,
       msg: "Incorrect login password and email",
  });
   }
     const myToken=jwt.sign({
  data: req.body.email
}, 'secret', { expiresIn: '24h' });
console.log(myToken);
return res.status(200).json({
      success: true,
     token: myToken,
     msg: "user login successfully",
  });
  } catch (error) {
    
  }
   
  

  
})
app.patch('/api/users/update/:id',async(req,res)=>{
try {
  if(req.body.password){
const salt = bcrypt.genSaltSync(10);
const hashPassword = await bcrypt.hash(req.body.password, salt);
const userupdated=await UserTable.findByIdAndUpdate(req.params.id,{...req.body,password:hashPassword},{new:true});
   return res.status(200).json({
      success: true,
      data: userupdated,
      msg: "user updated successfully",
    });
  }
   const userupdated=await UserTable.findByIdAndUpdate(req.params.id,req.body,{new:true});
   return res.status(200).json({
      success: true,
      data: userupdated,
      msg: "user updated successfully",
    });
} catch (error) {
  return res.status(500).json({
      success: false,
     error:error,
      msg: "imporper email and password",
    });
}
  
   
})
app.delete('/api/users/delete/:id',async(req,res)=>{
   const user=await UserTable.findByIdAndDelete(req.params.id);
   if(!user){
    return res.status(404).json({
      success: false,
     data:null,
      msg: "User not found",
    });
   }
   return res.status(200).json({
      success: true,
     
      msg: "user delete successfully",
    });
})
app.get('/api/users',async(req,res)=>{
   const user=await UserTable.find();
   
   return res.status(200).json({
      success: true,
     data:user,
      msg: "user fetched successfully",
    });
})
app.get('/api/users/:id',async(req,res)=>{
   try {
    const user=await UserTable.findById(req.params.id);
   
   return res.status(200).json({
      success: true,
     data:user,
      msg: "single user fetched successfully",
    });
   } catch (error) {

    return res.status(500).json({
      success: false,
     error:error,
      msg: "imporper email and password",
    });
   }
  
  
})
app.listen(4000, () => {
  console.log("server is running in port 4000");
});


