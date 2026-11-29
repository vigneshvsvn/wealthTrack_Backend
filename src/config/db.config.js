const mongoose = require("mongoose");
const env = require("./env.config");

const connectDB = async () => {
  try {
    await mongoose.connect(env.MONGO_URI);

    const connection = await mongoose.connect(
  env.MONGO_URI
);
console.log(`
====================================================
✅ MongoDB Connected Successfully
====================================================
🌍 Host     : ${connection.connection.host}
📂 Database : ${connection.connection.name}
====================================================

`);
  } catch(error){
   console.error("MongoDB Connection Failed:",error.message);
   process.exit(1);
}
};

module.exports = connectDB;