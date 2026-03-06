const Post = require("../models/Post");
const User = require("../models/User");
const Notification = require("../models/Notification");


// ======================================
// 📰 FOLLOW-BASED FEED
// ======================================
exports.getFeedPosts = async (req, res) => {
  try {
    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({ msg: "User not found" });
    }

    const posts = await Post.find({
      user: { $in: [...user.following, req.userId] }
    })
      .populate("user", "username profilePic")
      .populate("comments.user", "username profilePic")
      .sort({ createdAt: -1 });

    res.status(200).json(posts);

  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};


// ======================================
// ✏️ EDIT POST
// ======================================
exports.updatePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ msg: "Post not found" });
    }

    // 🔐 Ownership check
    if (post.user.toString() !== req.userId) {
      return res.status(403).json({ msg: "Not authorized" });
    }

    if (!req.body.caption || req.body.caption.trim() === "") {
      return res.status(400).json({ msg: "Caption cannot be empty" });
    }

    post.caption = req.body.caption.trim();
    await post.save();

    const populatedPost = await Post.findById(post._id)
      .populate("user", "username profilePic")
      .populate("comments.user", "username profilePic");

    res.status(200).json(populatedPost);

  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};


// ======================================
// 🗑 DELETE POST
// ======================================
exports.deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ msg: "Post not found" });
    }

    // 🔐 Ownership check
    if (post.user.toString() !== req.userId) {
      return res.status(403).json({ msg: "Not authorized" });
    }

    // 🧹 Delete related notifications
    await Notification.deleteMany({ post: post._id });

    await post.deleteOne();

    res.status(200).json({ msg: "Post deleted successfully" });

  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};