import express from "express";
import mongoose from "mongoose";
import multer from "multer";
import path from "path";
import { v2 as cloudinary } from "cloudinary";

const app = express();

// ✅ Body parser
app.use(express.urlencoded({ extended: true }));

// ✅ View engine
app.set("view engine", "ejs");

// ✅ MongoDB Connect
mongoose
  .connect(
    "mongodb://raunak:1234@ac-u2hztlu-shard-00-00.z9xoaim.mongodb.net:27017,ac-u2hztlu-shard-00-01.z9xoaim.mongodb.net:27017,ac-u2hztlu-shard-00-02.z9xoaim.mongodb.net:27017/nodejs?ssl=true&replicaSet=atlas-ggardl-shard-0&authSource=admin&retryWrites=true&w=majority"
  )
  .then(() => {
    console.log("Mongoose connected Successfully");
  })
  .catch((err) => {
    console.log(err);
  });

// ❌ react import hata diya

// ✅ Cloudinary config
cloudinary.config({
  cloud_name: "dwfix3h3x",
  api_key: "275619265888163",
  api_secret: "OCfpYPOIHR9kc-j38ZatbQZGaaw",
});

// Render Login
app.get("/", (req, res) => {
  res.render("Login.ejs", { url: null });
});

// Render Register
app.get("/register", (req, res) => {
  res.render("Register.ejs", { url: null });
});

// ✅ Multer storage
const storage = multer.diskStorage({
  destination: "./public/uploads",
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + path.extname(file.originalname);
    cb(null, file.fieldname + "-" + uniqueSuffix);
  },
});

const upload = multer({ storage: storage });

// ✅ Schema
const UserSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  filename: String,
  public_id: String,
  image_url: String,
});

const User = mongoose.model("cloudinary", UserSchema);

// ✅ Register Route
app.post("/register", upload.single("file"), async (req, res) => {
  const file = req.file; // FIX
  const { name, email, password } = req.body;

  const cloudinaryRes = await cloudinary.uploader.upload(file.path, {
    folder: "Image_uploader",
  });

  await User.create({
    name,
    email,
    password,
    filename: file.originalname, // FIX
    public_id: cloudinaryRes.public_id,
    image_url: cloudinaryRes.secure_url,
  });

  res.redirect("/");
});

// ✅ Login Route
app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const existingUser = await User.findOne({ email }); // FIX

  if (!existingUser) {
    return res.render("Login.ejs");
  }

  if (existingUser.password !== password) {
    return res.render("Login.ejs");
  }

  return res.render("profile.ejs", { User });
});

const port = 8000;

app.listen(port, () =>
  console.log(`Server is running on port ${port}`)
);