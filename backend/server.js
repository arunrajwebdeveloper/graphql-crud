require("dotenv").config();
const { ApolloServer } = require("@apollo/server");
const { startStandaloneServer } = require("@apollo/server/standalone"); // Different import!
const mongoose = require("mongoose");
const { typeDefs, resolvers } = require("./graphql/schema");

const MONGODB_URI = process.env.MONGO_URI;

async function startServer() {
  // 1. Initialize Apollo Server
  const server = new ApolloServer({
    typeDefs,
    resolvers,
  });

  // 2. Connect to MongoDB first
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("✅ Connected to MongoDB");

    // 3. Start the standalone server
    // This handles CORS and Body-parsing automatically
    const { url } = await startStandaloneServer(server, {
      listen: { port: 4000 },
    });

    console.log(`🚀 Server ready at: ${url}`);
  } catch (err) {
    console.error("❌ Server failed to start:", err);
  }
}

startServer();
