// function Post({ post }) {
//   return (
//     <div style={{ border: "1px solid gray", padding: "10px", marginBottom: "10px" }}>
//       <h3>{post?.user?.username || "Anonymous"}</h3>
//       <p>{post?.caption || "No caption"}</p>
//     </div>
//   );
// }

// export default Post;


// function Post({ post }) {
//   let username = "Anonymous";

//   if (post.user) {
//     // populated user from backend OR optimistic post
//     if (typeof post.user === "object" && post.user.username) {
//       username = post.user.username;
//     }
//   }

//   return (
//     <div style={{ border: "1px solid gray", padding: "10px", marginBottom: "10px" }}>
//       <h3>{username}</h3>
//       <p>{post.caption || "No caption"}</p>
//     </div>
//   );
// }

// export default Post;


// import { useContext } from "react";
// import { AuthContext } from "../context/AuthContext";
// import { api } from "../services/api";

// function Post({ post }) {
//   const { user } = useContext(AuthContext);

//   let username = "Anonymous";
//   if (post.user && post.user.username) {
//     username = post.user.username;
//   }

//   const isLiked = post.likes?.includes(user?.id);

//   const handleLike = async () => {
//     try {
//       const res = await api.put(`/posts/${post._id}/like`);
//       // update post in parent handled by optimistic update later
//       post.likes = res.data.likes;
//     } catch (err) {
//       console.log("Like error:", err);
//     }
//   };

//   return (
//     <div style={{ border: "1px solid gray", padding: "10px", marginBottom: "10px" }}>
//       <h3>{username}</h3>
//       <p>{post.caption}</p>

//       <button onClick={handleLike}>
//         {isLiked ? "❤️ Unlike" : "🤍 Like"}
//       </button>

//       <span style={{ marginLeft: "10px" }}>
//         {post.likes?.length || 0} likes
//       </span>
//     </div>
//   );
// }

// export default Post;


// import { useContext, useState } from "react";
// import { AuthContext } from "../context/AuthContext";
// import { api } from "../services/api";

// function Post({ post }) {
//   const { user } = useContext(AuthContext);
//   const [commentText, setCommentText] = useState("");
//   const [comments, setComments] = useState(post.comments || []);

//   const username = post.user?.username || "Anonymous";
//   const isLiked = post.likes?.includes(user?.id);

//   const handleLike = async () => {
//     const res = await api.put(`/posts/${post._id}/like`);
//     post.likes = res.data.likes;
//   };

//   const addComment = async () => {
//     if (!commentText.trim()) return;

//     try {
//       const res = await api.post(`/posts/${post._id}/comment`, {
//         text: commentText
//       });

//       setComments(res.data.comments);
//       setCommentText("");
//     } catch (err) {
//       console.log("Comment error:", err);
//     }
//   };

//   return (
//     <div style={{ border: "1px solid gray", padding: "10px", marginBottom: "15px" }}>
//       <h3>{username}</h3>
//       <p>{post.caption}</p>

//       {/* ❤️ Like */}
//       <button onClick={handleLike}>
//         {isLiked ? "❤️ Unlike" : "🤍 Like"}
//       </button>
//       <span style={{ marginLeft: "10px" }}>
//         {post.likes?.length || 0} likes
//       </span>

//       {/* 💬 Comments */}
//       <div style={{ marginTop: "10px" }}>
//         {comments.map((c, i) => (
//           <div key={i}>
//             <strong>{c.user?.username || "User"}:</strong> {c.text}
//           </div>
//         ))}
//       </div>

//       {/* ➕ Add comment */}
//       <input
//         placeholder="Write a comment..."
//         value={commentText}
//         onChange={(e) => setCommentText(e.target.value)}
//         style={{ width: "100%", marginTop: "8px" }}
//       />

//       <button onClick={addComment} style={{ marginTop: "5px" }}>
//         Comment
//       </button>
//     </div>
//   );
// }

// export default Post;


import { useContext, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import { api } from "../services/api";
import { FaRegComment, FaShareAlt } from "react-icons/fa";


function Post({ post, onPostUpdated, onPostDeleted }) {
  const { user } = useContext(AuthContext);
  const [text, setText] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [editedCaption, setEditedCaption] = useState(post.caption || "");
  const [savingEdit, setSavingEdit] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const username = post.user?.username || "Anonymous";
  const currentUserId = user?.id || user?._id;
  const ownerId = post.user?._id || post.user;
  const isOwner = currentUserId && ownerId && ownerId.toString() === currentUserId.toString();
  const isLiked = (post.likes || []).some((likeUserId) => likeUserId.toString() === currentUserId?.toString());

  // ❤️ Like
  const handleLike = async () => {
    try {
      const res = await api.put(`/posts/${post._id}/like`);
      onPostUpdated?.(res.data);
    } catch (err) {
      console.log("Like error:", err);
    }
  };

  // 💬 Comment
  const addComment = async () => {
    if (!text.trim()) return;

    try {
      const res = await api.post(`/posts/${post._id}/comment`, {
        text
      });

      onPostUpdated?.(res.data);
      setText("");
    } catch (err) {
      console.log("Comment error:", err);
    }
  };

  const handleSaveEdit = async () => {
    if (!editedCaption.trim()) return;

    try {
      setSavingEdit(true);
      const res = await api.put(`/posts/${post._id}`, {
        caption: editedCaption.trim()
      });

      onPostUpdated?.(res.data);
      setIsEditing(false);
    } catch (err) {
      console.log("Edit error:", err);
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Delete this post?")) return;

    try {
      setDeleting(true);
      await api.delete(`/posts/${post._id}`);
      onPostDeleted?.(post._id);
    } catch (err) {
      console.log("Delete error:", err);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="bg-white p-4 rounded-lg shadow hover:shadow-lg transition-shadow">
      {/* header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <img
            src={`https://i.pravatar.cc/40?u=${post.user?._id || username}`}
            alt="avatar"
            className="w-10 h-10 rounded-full mr-3"
          />
          <div>
            <h3 className="font-semibold">{username}</h3>
            {post.createdAt && (
              <p className="text-xs text-gray-500">
                {new Date(post.createdAt).toLocaleString()}
              </p>
            )}
          </div>
        </div>
        {isOwner && (
          <div className="flex items-center gap-2">
            {!isEditing && (
              <button
                onClick={() => {
                  setEditedCaption(post.caption || "");
                  setIsEditing(true);
                }}
                className="text-xs text-blue-600 hover:text-blue-800"
              >
                Edit
              </button>
            )}
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="text-xs text-red-600 hover:text-red-800 disabled:opacity-50"
            >
              {deleting ? "Deleting..." : "Delete"}
            </button>
          </div>
        )}
      </div>

      {/* caption */}
      {isEditing ? (
        <div className="mt-2 space-y-2">
          <textarea
            value={editedCaption}
            onChange={(e) => setEditedCaption(e.target.value)}
            className="w-full border rounded-md px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <div className="flex gap-2">
            <button
              onClick={handleSaveEdit}
              disabled={savingEdit}
              className="bg-blue-600 text-white px-3 py-1 rounded-md hover:bg-blue-700 disabled:opacity-50"
            >
              {savingEdit ? "Saving..." : "Save"}
            </button>
            <button
              onClick={() => {
                setEditedCaption(post.caption || "");
                setIsEditing(false);
              }}
              className="bg-gray-200 text-gray-700 px-3 py-1 rounded-md hover:bg-gray-300"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <p className="mt-2 text-gray-700">{post.caption}</p>
      )}

      {/* image */}
      {post.image && (
        <img
          src={post.image}
          alt="post"
          className="w-full mt-3 rounded-md object-cover"
        />
      )}

      {/* actions */}
      <div className="mt-3 flex items-center space-x-4">
        <button
          onClick={handleLike}
          className="text-2xl focus:outline-none"
        >
          {isLiked ? "❤️" : "🤍"}
        </button>
        <span className="text-sm text-gray-600 flex items-center">
          <FaRegComment className="mr-1" /> {post.comments?.length || 0}
        </span>
        <span className="text-sm text-gray-600 ml-auto flex items-center">
          {post.likes?.length || 0} likes
        </span>
        <button className="text-gray-500 hover:text-gray-700 ml-4">
          <FaShareAlt />
        </button>
      </div>

      {/* comments */}
      <div className="mt-3 space-y-2 text-sm">
        {(post.comments || []).map((c, i) => (
          <div key={i} className="flex justify-between">
            <span>
              <strong>{c.user?.username || "User"}</strong>: {c.text}
            </span>
            {c.createdAt && (
              <span className="text-xs text-gray-400">
                {new Date(c.createdAt).toLocaleDateString()}
              </span>
            )}
          </div>
        ))}
      </div>

      {/* add comment */}
      <div className="mt-3 flex space-x-2">
        <input
          placeholder="Write a comment..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="flex-1 border rounded-md px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          onClick={addComment}
          className="bg-blue-600 text-white px-3 py-1 rounded-md hover:bg-blue-700 transition-colors"
        >
          Comment
        </button>
      </div>
    </div>
  );
}

export default Post;
