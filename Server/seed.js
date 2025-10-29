const mongoose = require("mongoose");
const { faker } = require("@faker-js/faker");
const bcrypt = require("bcrypt");

// Import models
const User = require("./Models/UserModel");
const ServiceProvider = require("./Models/ServiceProviderModel");
const Service = require("./Models/ServiceModel");

// MongoDB Connection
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

// Hash password
const hashPassword = async (password) => {
  const salt = await bcrypt.genSalt(10);
  return await bcrypt.hash(password, salt);
};

const paymentTypes = ["Per Work", "Per Hour", "Per Month"];
// Generate location very near the provided coordinates
const generateLocation = (object = false) => {
  // Base coordinates: 21.707916, 72.977193
  const baseLat = 21.707916;
  const baseLng = 72.977193;

  // Generate much smaller random offset (maximum of 0.003 degrees ~ 300m)
  // Small offsets to keep locations very close to the base coordinates
  const maxOffset = 0.003; // Approximately 300 meters

  // Random direction but with very small deviation
  const lat = baseLat + (Math.random() - 0.5) * 2 * maxOffset;
  const lng = baseLng + (Math.random() - 0.5) * 2 * maxOffset;

  // Return as string format "latitude, longitude"
  if (object) {
    return {
      latitude: lat.toFixed(6),
      longitude: lng.toFixed(6),
    };
  }
  return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
};

// Simple login guide for testing
const printLoginGuide = (users, serviceProviders) => {
  console.log("\n===== TESTING LOGIN CREDENTIALS =====");
  console.log("All accounts use password: 12345678\n");

  console.log("--- Regular Users ---");
  users.slice(0, 5).forEach((user) => {
    console.log(`Email: ${user.email}`);
  });

  console.log("\n--- Service Providers ---");
  let providersByCategory = {};
  serviceProviders.forEach((provider) => {
    if (!providersByCategory[provider.jobCategory]) {
      providersByCategory[provider.jobCategory] = [];
    }
    providersByCategory[provider.jobCategory].push(provider);
  });

  for (const category in providersByCategory) {
    console.log(`\n${category} Providers:`);
    providersByCategory[category].slice(0, 2).forEach((provider) => {
      console.log(`Email: ${provider.email}`);
    });
  }

  console.log("\n===================================");
};

// Job categories - simpler list
const jobCategories = [
  "Gardener",
  "Electrician",
  "Mechanic",
  "Teacher",
  "Babysitter",
  "Carpenter",
  "Driver",
  "Plumber",
  "Painter",
  "House Cleaner",
];

// Create users
const createUsers = async (count) => {
  const users = [];
  const hashedPassword = await hashPassword("12345678");

  console.log(`Creating ${count} regular users...`);

  for (let i = 0; i < count; i++) {
    const userNumber = i + 1;
    const user = new User({
      name: `User ${userNumber}`,
      email: `user-${userNumber}@example.com`,
      role: "user",
      mobile: parseInt(`12345${userNumber.toString().padStart(5, "0")}`),
      password: hashedPassword,
    });

    await user.save();
    users.push(user);
  }

  console.log(`Created ${users.length} users successfully!`);
  return users;
};

// Create service providers
const createServiceProviders = async (count) => {
  const serviceProviders = [];
  const hashedPassword = await hashPassword("12345678");

  console.log(`Creating ${count} service providers...`);

  // Make sure we have enough providers for each job category
  const providersPerCategory = Math.ceil(count / jobCategories.length);

  let providerCount = 0;
  for (const jobCategory of jobCategories) {
    for (let i = 1; i <= providersPerCategory; i++) {
      if (providerCount >= count) break; // Stop if we've created enough providers

      const providerNumber = providerCount + 1;
      const gender = i % 2 === 0 ? "female" : "male"; // Alternate genders

      const serviceProvider = new ServiceProvider({
        name: `${jobCategory} ${i}`,
        email: `${jobCategory.toLowerCase().replace(/\s+/g, "-")}-${i}@example.com`,
        role: "serviceProvider", // Changed from "service-provider" to match your example
        mobile:
          8400000000 +
          parseInt(
            `${providerNumber}${providerNumber.toString().padStart(3, "0")}`,
          ),
        password: hashedPassword,
        DoB: faker.date
          .birthdate({ min: 25, max: 55, mode: "age" })
          .toISOString()
          .split("T")[0],
        aboutYou: `Experienced ${jobCategory.toLowerCase()} with ${5 + i} years in the field.`,
        gender: gender,
        image: `https://randomuser.me/api/portraits/${gender === "female" ? "women" : "men"}/${i % 30}.jpg`,
        paymentType: paymentTypes[Math.floor(Math.random() * 3)],
        jobCategory: jobCategory.toLowerCase(),
        location: generateLocation(),
        preferenceDistance: 5 + (i % 45), // 5-50km range
        salary: 300 + Math.floor(Math.random() * 700), // ₹300-₹1000 per hour
        workDescription: `Professional ${jobCategory.toLowerCase()} specializing in residential and commercial projects.`,
      });

      await serviceProvider.save();
      serviceProviders.push(serviceProvider);
      providerCount++;
    }
  }

  console.log(
    `Created ${serviceProviders.length} service providers successfully!`,
  );
  return serviceProviders;
};

// Create service requests
const createServices = async (users, serviceProviders, count) => {
  const services = [];
  const statuses = [
    "ReqPending",
    "Pending",
    "Accepted",
    "Completed",
    "Rejected",
  ];

  console.log(`Creating ${count} service requests...`);

  for (let i = 0; i < count; i++) {
    const randomUser = users[i % users.length];
    const randomServiceProvider = serviceProviders[i % serviceProviders.length];

    // Create service request date (within next 2 weeks)
    const serviceDate = new Date();
    serviceDate.setDate(serviceDate.getDate() + (i % 14));

    // Simple time format
    const timeFormatted = `${9 + (i % 8)}:00 ${i % 2 === 0 ? "AM" : "PM"}`;

    const service = new Service({
      userId: randomUser._id,
      serviceProviderId: randomServiceProvider._id,
      serviceTitle: `Need a ${randomServiceProvider.jobCategory}`,
      serviceDescription: `Looking for help with ${faker.lorem.sentence(5)}`,
      date: serviceDate,
      time: timeFormatted,
      location: generateLocation(true),
      images: [`https://picsum.photos/seed/${i}/400/300`],
      status: statuses[i % statuses.length],
    });

    await service.save();
    services.push(service);
  }

  console.log(`Created ${services.length} service requests successfully!`);
  return services;
};

// Seed database
const seedDatabase = async () => {
  try {
    // Clear existing data
    await User.deleteMany({});
    await ServiceProvider.deleteMany({});
    await Service.deleteMany({});

    console.log("Existing data cleared. Starting to seed...");

    // Create new data - reduced numbers
    const users = await createUsers(10);
    const serviceProviders = await createServiceProviders(18); // Increased to cover all job categories
    const services = await createServices(users, serviceProviders, 20);

    console.log("Database seeded successfully!");
    console.log(
      `Created: ${users.length} users, ${serviceProviders.length} service providers, ${services.length} service requests`,
    );

    // Print login credentials for easy testing
    printLoginGuide(users, serviceProviders);

    mongoose.disconnect();
    console.log("Database connection closed.");
  } catch (error) {
    console.error("Error seeding database:", error);
    process.exit(1);
  }
};

// Run the seeding process
connectDB().then(() => {
  seedDatabase();
});
