require("dotenv").config();

const cloudinary = require("cloudinary").v2;

const requiredConfig = [
  "CLOUDINARY_CLOUD_NAME",
  "CLOUDINARY_API_KEY",
  "CLOUDINARY_API_SECRET",
];

const missingConfig = requiredConfig.filter((name) => !process.env[name]);

if (missingConfig.length > 0) {
  throw new Error(`Missing Cloudinary configuration: ${missingConfig.join(", ")}`);
}

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

module.exports = cloudinary;
