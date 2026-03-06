const router = require("express").Router();
const Post = require("../models/Post");
const User = require("../models/User");
const Notification = require("../models/Notification");
const auth = require("../middleware/authMiddleware");
const upload = require("../middleware/upload");

const emitNotification = async (req, notificationId, receiverId) => {
  const io = req.app.get("io");
  if (!io) return;

  const notification = await Notification.findById(notificationId)
    .populate("from", "username profilePic")
    .populate("post");

  io.to(`user:${receiverId.toString()}`).emit("notification:new", notification);
};


// ======================================
// 🔹 FOLLOW-BASED FEED
// ======================================
router.get("/feed", auth, async (req, res) => {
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
});


// ======================================
// 🔹 GET ALL POSTS
// ======================================
router.get("/", auth, async (req, res) => {
  try {
    const posts = await Post.find()
      .populate("user", "username profilePic")
      .populate("comments.user", "username profilePic")
      .sort({ createdAt: -1 });

    res.status(200).json(posts);

  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});


// ======================================
// 🔹 CREATE POST
// ======================================
router.post("/", auth, upload.single("image"), async (req, res) => {
  try {
    const newPost = new Post({
      caption: req.body.caption,
      user: req.userId,
      image: req.file ? req.file.path : null
    });

    const savedPost = await newPost.save();

    const populatedPost = await Post.findById(savedPost._id)
      .populate("user", "username profilePic");

    res.status(201).json(populatedPost);

  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});


// ======================================
// ❤️ LIKE / UNLIKE POST
// ======================================
router.put("/:id/like", auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ msg: "Post not found" });
    }

    const userId = req.userId;

    const alreadyLiked = post.likes.some(
      (id) => id.toString() === userId
    );

    if (alreadyLiked) {
      // 🔹 UNLIKE
      post.likes = post.likes.filter(
        (id) => id.toString() !== userId
      );

      // 🧹 Remove like notification
      await Notification.deleteOne({
        type: "like",
        from: userId,
        to: post.user,
        post: post._id
      });

    } else {
      // 🔹 LIKE
      post.likes.push(userId);

      // 🔔 Create notification (avoid self-like)
      if (post.user.toString() !== userId) {
        const notification = await Notification.create({
          type: "like",
          from: userId,
          to: post.user,
          post: post._id
        });

        await emitNotification(req, notification._id, post.user);
      }
    }

    await post.save();

    const populatedPost = await Post.findById(post._id)
      .populate("user", "username profilePic")
      .populate("comments.user", "username profilePic");

    res.status(200).json(populatedPost);

  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});


// ======================================
// 💬 ADD COMMENT
// ======================================
router.post("/:id/comment", auth, async (req, res) => {
  try {
    if (!req.body.text || req.body.text.trim() === "") {
      return res.status(400).json({ msg: "Comment cannot be empty" });
    }

    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ msg: "Post not found" });
    }

    const newComment = {
      user: req.userId,
      text: req.body.text.trim()
    };

    post.comments.push(newComment);
    await post.save();

    // 🔔 Create notification (avoid self-comment)
    if (post.user.toString() !== req.userId) {
      const notification = await Notification.create({
        type: "comment",
        from: req.userId,
        to: post.user,
        post: post._id
      });

      await emitNotification(req, notification._id, post.user);
    }

    const populatedPost = await Post.findById(post._id)
      .populate("user", "username profilePic")
      .populate("comments.user", "username profilePic");

    res.status(200).json(populatedPost);

  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});


// ======================================
// ✏️ EDIT POST
// ======================================
router.put("/:id", auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ msg: "Post not found" });
    }

    if (post.user.toString() !== req.userId) {
      return res.status(403).json({ msg: "Not authorized" });
    }

    if (req.body.caption) {
      post.caption = req.body.caption;
    }

    await post.save();

    const populatedPost = await Post.findById(post._id)
      .populate("user", "username profilePic");

    res.status(200).json(populatedPost);

  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});


// ======================================
// 🗑 DELETE POST
// ======================================
router.delete("/:id", auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ msg: "Post not found" });
    }

    if (post.user.toString() !== req.userId) {
      return res.status(403).json({ msg: "Not authorized" });
    }

    // 🧹 Delete related notifications
    await Notification.deleteMany({
      post: post._id
    });

    await post.deleteOne();

    res.status(200).json({ msg: "Post deleted successfully" });

  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});


module.exports = router;