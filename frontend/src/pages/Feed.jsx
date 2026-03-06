
// import { useEffect, useState } from "react";
// import { api } from "../services/api";
// import Post from "../components/Post";

// function Feed() {
//   const [posts, setPosts] = useState([]);
//   const [caption, setCaption] = useState("");

//   const fetchPosts = async () => {
//     try {
//       const res = await api.get("/posts");
//       setPosts(res.data);
//     } catch (err) {
//       console.log("Fetch error:", err);
//     }
//   };

//   const createPost = async () => {
//     if (!caption.trim()) {
//       alert("Post cannot be empty");
//       return;
//     }

//     const tempPost = {
//       _id: Date.now(),
//       caption,
//       user: null
//     };

//     setPosts([tempPost, ...posts]);
//     setCaption("");

//     try {
//       const res = await api.post("/posts", { caption });
//       setPosts((prev) =>
//         prev.map((p) => (p._id === tempPost._id ? res.data : p))
//       );
//     } catch (err) {
//       setPosts((prev) => prev.filter((p) => p._id !== tempPost._id));
//       alert("Post failed");
//     }
//   };

//   useEffect(() => {
//     fetchPosts();
//   }, []);

//   return (
//     <div style={{ padding: "20px", maxWidth: "500px", margin: "auto" }}>
//       <h1>Social Media Feed</h1>

//       <textarea
//         placeholder="What's on your mind?"
//         value={caption}
//         onChange={(e) => setCaption(e.target.value)}
//         style={{ width: "100%", padding: "10px" }}
//       />

//       <button onClick={createPost} style={{ marginTop: "10px" }}>
//         Post
//       </button>

//       <br /><br />

//       {posts.map((post) => (
//         <Post key={post._id} post={post} />
//       ))}
//     </div>
//   );
// }

// export default Feed;

// import { useEffect, useState, useContext } from "react";
// import { api } from "../services/api";
// import Post from "../components/Post";
// import { AuthContext } from "../context/AuthContext";

// function Feed() {
//   // 🔹 logged-in user from AuthContext
//   const { user } = useContext(AuthContext);

//   const [posts, setPosts] = useState([]);
//   const [caption, setCaption] = useState("");
//   const [image, setImage] = useState(null);


//   // 🔹 fetch posts from backend
//   const fetchPosts = async () => {
//     try {
//       const res = await api.get("/posts");
//       setPosts(res.data);
//     } catch (err) {
//       console.log("Fetch error:", err);
//     }
//   };

//   // 🔹 create post (optimistic UI)
//   const createPost = async () => {
//     if (!caption.trim()) {
//       alert("Post cannot be empty");
//       return;
//     }

//     // ✅ optimistic post WITH username (NO MORE Anonymous)
//     const tempPost = {
//       _id: Date.now(),
//       caption,
//       user: { username: user.username }
//     };

//     // show instantly
//     setPosts([tempPost, ...posts]);
//     setCaption("");

//     try {
//       const res = await api.post("/posts", { caption });

//       // replace temp post with real post from backend
//       setPosts((prevPosts) =>
//         prevPosts.map((p) =>
//           p._id === tempPost._id ? res.data : p
//         )
//       );
//     } catch (err) {
//       // rollback on failure
//       setPosts((prevPosts) =>
//         prevPosts.filter((p) => p._id !== tempPost._id)
//       );
//       alert("Post failed");
//     }
//   };

//   // 🔹 load posts once
//   useEffect(() => {
//     fetchPosts();
//   }, []);

//   return (
//     <div style={{ padding: "20px", maxWidth: "500px", margin: "auto" }}>
//       <h1>Social Media Feed</h1>

//       <textarea
//         placeholder="What's on your mind?"
//         value={caption}
//         onChange={(e) => setCaption(e.target.value)}
//         style={{ width: "100%", padding: "10px" }}
//       />

//       <button onClick={createPost} style={{ marginTop: "10px" }}>
//         Post
//       </button>

//       <br /><br />

//       {posts.map((post) => (
//         <Post key={post._id} post={post} />
//       ))}
//     </div>
//   );
// }

// export default Feed;


import { useEffect, useState, useContext } from "react";
import { api } from "../services/api";
import Post from "../components/Post";
import Sidebar from "../components/Sidebar";
import { AuthContext } from "../context/AuthContext";
import { FaSearch, FaUsers } from "react-icons/fa";

function Feed() {
  const { user } = useContext(AuthContext);

  const [posts, setPosts] = useState([]);
  const [caption, setCaption] = useState("");
  const [image, setImage] = useState(null);

  const handlePostUpdated = (updatedPost) => {
    setPosts((prevPosts) =>
      prevPosts.map((p) =>
        p._id === updatedPost._id ? updatedPost : p
      )
    );
  };

  const handlePostDeleted = (postId) => {
    setPosts((prevPosts) => prevPosts.filter((p) => p._id !== postId));
  };

  // 🔹 Create post with image
  const createPost = async () => {
    if (!caption.trim() && !image) {
      alert("Post cannot be empty");
      return;
    }

    const formData = new FormData();
    formData.append("caption", caption);
    if (image) formData.append("image", image);

    // 🔥 Optimistic preview post
    const tempPost = {
      _id: Date.now(),
      caption,
      image: image ? URL.createObjectURL(image) : null,
      user: { username: user.username },
      likes: [],
      comments: []
    };

    setPosts((prevPosts) => [tempPost, ...prevPosts]);
    setCaption("");
    setImage(null);

    try {
      const res = await api.post("/posts", formData, {
        headers: {
          "Content-Type": "multipart/form-data"
        }
      });

      // replace temp post with real post
      setPosts((prevPosts) =>
        prevPosts.map((p) =>
          p._id === tempPost._id ? res.data : p
        )
      );
    } catch {
      alert("Post failed");
      setPosts((prevPosts) =>
        prevPosts.filter((p) => p._id !== tempPost._id)
      );
    }
  };

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const res = await api.get("/posts");
        setPosts(res.data);
      } catch {
        console.log("Fetch error");
      }
    };
    
    fetchPosts();
  }, []);

  return (
    <div className="flex gap-6">
      {/* Main Feed */}
      <div className="flex-1 max-w-2xl">
        <h1 className="text-3xl font-bold text-center mb-6">Social Feed</h1>

        {/* Welcome Card for New Users */}
        {posts.length === 0 && (
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-6 rounded-lg shadow-lg mb-6">
            <h2 className="text-2xl font-bold mb-2">Welcome to SocialApp!</h2>
            <p className="mb-4">
              Start by following other users or creating your first post.
            </p>
            <div className="flex gap-3">
              <a
                href="/search"
                className="flex items-center justify-center bg-white text-blue-600 px-4 py-2 rounded-lg font-semibold hover:bg-blue-50 transition"
              >
                <FaSearch className="mr-2" />
                Search Users
              </a>
              <a
                href="/users"
                className="flex items-center justify-center bg-blue-700 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-800 transition"
              >
                <FaUsers className="mr-2" />
                Discover Users
              </a>
            </div>
          </div>
        )}

        {/* Create Post Card */}
        <div className="bg-white p-4 rounded-lg shadow-lg border border-gray-200 mb-6">
        <textarea
          className="w-full border rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="What\'s on your mind?"
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
        />

        <div className="mt-2 flex space-x-2 items-center">
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setImage(e.target.files[0])}
            className="text-sm"
          />
          <button
            onClick={createPost}
            className="ml-auto bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Post
          </button>
        </div>
        </div>

        {/* posts list */}
        <div className="space-y-6">
          {posts.length === 0 ? (
            <p className="text-center text-gray-500 py-8">No posts in your feed. Follow more users to see their posts!</p>
          ) : (
            posts.map((post) => (
              <Post
                key={post._id}
                post={post}
                onPostUpdated={handlePostUpdated}
                onPostDeleted={handlePostDeleted}
              />
            ))
          )}
        </div>
      </div>

      {/* Sidebar with Suggested Users */}
      <Sidebar />
    </div>
  );
}

export default Feed;
