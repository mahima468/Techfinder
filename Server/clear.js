const mongoose = require("mongoose");
const User = require("./Models/UserModel");
const ServiceProvider = require("./Models/ServiceProviderModel");
const Service = require("./Models/ServiceModel");

const connectDB = async () => {
  try {
    await mongoose.connect(
      "mongodb+srv://hardi08801:fjfjfjfj@techfinder-db-cluster.tcxuozr.mongodb.net/?retryWrites=true&w=majority&appName=TechFinder-DB-Cluster",
      {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      },
    );
    console.log("MongoDB Connected");
  } catch (err) {
    console.error("Database Connection Error:", err.message);
    process.exit(1);
  }
};

const clearDatabase = async () => {
  try {
    await User.deleteMany({});
    await ServiceProvider.deleteMany({});
    await Service.deleteMany({});
    console.log("All data removed successfully.");
    mongoose.disconnect();
  } catch (error) {
    console.error("Error clearing database:", error);
    process.exit(1);
  }
};

connectDB().then(clearDatabase);
