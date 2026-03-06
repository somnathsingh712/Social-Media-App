// function Post({ post }) {
//   return (
//     <div>
//       <img src={post.image} />
//       <p>{post.caption}</p>
//     </div>
//   );
// }

// export default Post;

function Post({ post }) {
  return (
    <div style={{
      border: "1px solid gray",
      padding: "10px",
      marginBottom: "10px"
    }}>
      <h3>{post.user?.username}</h3>
      <p>{post.caption}</p>

      {post.image && (
        <img
          src={post.image}
          alt=""
          style={{ width: "200px" }}
        />
      )}
    </div>
  );
}

export default Post;
