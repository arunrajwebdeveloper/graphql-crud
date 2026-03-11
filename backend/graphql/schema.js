const Post = require("../models/Post");

// 1. Type Definitions (Schema)
const typeDefs = `#graphql
  type Post {
    id: ID!
    title: String!
    content: String!
  }

  type Query {
    getPosts: [Post]             # Get All (Read)
    getPost(id: ID!): Post       # Get By ID (Read)
  }

  type Mutation {
    createPost(title: String!, content: String!): Post        # Create
    updatePost(id: ID!, title: String, content: String): Post # Patch/Update
    deletePost(id: ID!): String                               # Delete
  }
`;

// 2. Resolvers (Logic)
const resolvers = {
  Query: {
    getPosts: async () => await Post.find(),
    getPost: async (_, { id }) => await Post.findById(id),
  },
  Mutation: {
    createPost: async (_, { title, content }) => {
      const post = new Post({ title, content });
      return await post.save();
    },
    updatePost: async (_, { id, title, content }) => {
      // { new: true } returns the updated version of the document
      return await Post.findByIdAndUpdate(
        id,
        { title, content },
        { new: true },
      );
    },
    deletePost: async (_, { id }) => {
      await Post.findByIdAndDelete(id);
      return "Post deleted successfully";
    },
  },
};

module.exports = { typeDefs, resolvers };
