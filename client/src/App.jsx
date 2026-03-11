import React, { useState } from "react";
// frontend/src/App.js
import { gql } from "@apollo/client"; // --- GraphQL Operations ---
import { useQuery, useMutation } from "@apollo/client/react";

// 1. READ ALL (GET /posts)
const GET_POSTS = gql`
  query {
    getPosts {
      id
      title
      content
    }
  }
`;

// 2. READ BY ID (GET /posts/:id)
const GET_POST_BY_ID = gql`
  query GetPost($id: ID!) {
    getPost(id: $id) {
      id
      title
      content
    }
  }
`;

// 3. CREATE (POST /posts)
const CREATE_POST = gql`
  mutation CreatePost($title: String!, $content: String!) {
    createPost(title: $title, content: $content) {
      id
      title
    }
  }
`;

// 4. PATCH/UPDATE (PATCH /posts/:id)
const UPDATE_POST = gql`
  mutation UpdatePost($id: ID!, $title: String, $content: String) {
    updatePost(id: $id, title: $title, content: $content) {
      id
      title
      content
    }
  }
`;

// 5. DELETE (DELETE /posts/:id)
const DELETE_POST = gql`
  mutation DeletePost($id: ID!) {
    deletePost(id: $id)
  }
`;

// --- 2. THE DETAILS COMPONENT ---

function PostDetails({ id, onClose }) {
  // This query only runs when 'id' changes
  const { loading, error, data } = useQuery(GET_POST_BY_ID, {
    variables: { id },
    skip: !id, // Don't fetch if no ID is selected
  });

  if (loading) return <p>Loading details...</p>;
  if (error) return <p>Error loading post.</p>;
  if (!data?.getPost) return null;

  const { title, content } = data.getPost;

  return (
    <div
      style={{ border: "2px solid blue", padding: "15px", marginTop: "20px" }}
    >
      <h3>Detail View (GetByID)</h3>
      <h2>{title}</h2>
      <p>{content}</p>
      <button onClick={onClose}>Close Details</button>
    </div>
  );
}

function App() {
  const [selectedId, setSelectedId] = useState(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [editingId, setEditingId] = useState(null);

  // FETCH ALL (Read)
  const { loading, error, data } = useQuery(GET_POSTS);

  // CREATE / DELETE / UPDATE (Write)
  const [createPost] = useMutation(CREATE_POST, {
    refetchQueries: [{ query: GET_POSTS }],
  });
  const [deletePost] = useMutation(DELETE_POST, {
    refetchQueries: [{ query: GET_POSTS }],
  });
  const [updatePost, { loading: isMutating }] = useMutation(UPDATE_POST, {
    refetchQueries: [{ query: GET_POSTS }],
  });

  const handleSave = async () => {
    if (editingId) {
      await updatePost({ variables: { id: editingId, title, content } });
      setEditingId(null);
    } else {
      await createPost({ variables: { title, content } });
    }
    setTitle("");
    setContent("");
  };

  const startEdit = (post) => {
    setEditingId(post.id);
    setTitle(post.title);
    setContent(post.content);
  };

  if (loading) return <h3>Loading...</h3>;
  if (error) return <p>Error: {error.message}</p>;

  return (
    <div style={{ padding: "20px", maxWidth: "600px", margin: "auto" }}>
      <h1>Post Manager</h1>

      {/* Form for Create and Update */}
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Title"
      />
      <br />
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Content"
      />
      <br />
      <button onClick={handleSave}>
        {editingId ? "Update Post" : "Add Post"}
      </button>

      <hr />

      {/* List Display (Read All) */}
      {data.getPosts.map((post) => (
        <div
          key={post.id}
          style={{
            border: "1px solid #ccc",
            padding: "10px",
            marginBottom: "10px",
          }}
        >
          <h3 onClick={() => setSelectedId(post.id)}>{post.title}</h3>
          <p>{post.content}</p>
          <button onClick={() => startEdit(post)}>Edit</button>
          <button onClick={() => deletePost({ variables: { id: post.id } })}>
            Delete
          </button>
        </div>
      ))}

      <hr />

      {/* DETAILS SECTION */}
      <div style={{ flex: 1 }}>
        {selectedId ? (
          <PostDetails id={selectedId} onClose={() => setSelectedId(null)} />
        ) : (
          <p>Click a post title to see details via GetByID query.</p>
        )}
      </div>
    </div>
  );
}

export default App;
