const User = require("../models/User");
const Post = require("../models/Post");
const Notification = require("../models/Notification");


// ======================================
// 🔄 FOLLOW / UNFOLLOW
// ======================================
exports.toggleFollow = async (req, res) => {
  try {
    const targetUserId = req.params.id;
    const currentUserId = req.userId;

    if (targetUserId === currentUserId) {
      return res.status(400).json({ msg: "You cannot follow yourself" });
    }

    const targetUser = await User.findById(targetUserId);
    const currentUser = await User.findById(currentUserId);

    if (!targetUser || !currentUser) {
      return res.status(404).json({ msg: "User not found" });
    }

    const isFollowing = currentUser.following.some(
      (id) => id.toString() === targetUserId
    );

    if (isFollowing) {
      // 🔹 UNFOLLOW
      currentUser.following.pull(targetUserId);
      targetUser.followers.pull(currentUserId);

      await currentUser.save();
      await targetUser.save();

      // 🧹 Remove follow notification
      await Notification.deleteOne({
        type: "follow",
        from: currentUserId,
        to: targetUserId
      });

      return res.status(200).json({
        msg: "Unfollowed",
        following: false,
        followersCount: targetUser.followers.length
      });

    } else {
      // 🔹 FOLLOW
      currentUser.following.push(targetUserId);
      targetUser.followers.push(currentUserId);

      await currentUser.save();
      await targetUser.save();

      // 🔔 Avoid duplicate notification
      const existingNotification = await Notification.findOne({
        type: "follow",
        from: currentUserId,
        to: targetUserId
      });

      if (!existingNotification) {
        const notification = await Notification.create({
          type: "follow",
          from: currentUserId,
          to: targetUserId
        });

        const io = req.app.get("io");
        if (io) {
          const populatedNotification = await Notification.findById(notification._id)
            .populate("from", "username profilePic")
            .populate("post");

          io.to(`user:${targetUserId}`).emit("notification:new", populatedNotification);
        }
      }

      return res.status(200).json({
        msg: "Followed",
        following: true,
        followersCount: targetUser.followers.length
      });
    }

  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};


// ======================================
// 👥 GET FOLLOWERS
// ======================================
exports.getFollowers = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .populate("followers", "username profilePic email");

    if (!user) {
      return res.status(404).json({ msg: "User not found" });
    }

    res.status(200).json(user.followers);

  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};


// ======================================
// 👥 GET FOLLOWING
// ======================================
exports.getFollowing = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .populate("following", "username profilePic email");

    if (!user) {
      return res.status(404).json({ msg: "User not found" });
    }

    res.status(200).json(user.following);

  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};


// ======================================
// 🔔 GET NOTIFICATIONS
// ======================================
exports.getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({
      to: req.userId
    })
      .populate("from", "username profilePic")
      .populate("post")
      .sort({ createdAt: -1 });

    res.status(200).json(notifications);

  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};


// ======================================
// 🔴 GET UNREAD COUNT
// ======================================
exports.getUnreadCount = async (req, res) => {
  try {
    const count = await Notification.countDocuments({
      to: req.userId,
      read: false
    });

    res.status(200).json({ unread: count });

  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};


// ======================================
// ✅ MARK NOTIFICATION AS READ (SECURE)
// ======================================
exports.markAsRead = async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      {
        _id: req.params.id,
        to: req.userId
      },
      { read: true },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({ msg: "Notification not found" });
    }

    res.status(200).json({ msg: "Notification marked as read" });

  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};


// ======================================
// 🔍 SEARCH USERS (Exclude self)
// ======================================
exports.searchUsers = async (req, res) => {
  try {
    const query = req.query.q;

    if (!query) {
      return res.status(400).json({ msg: "Search query required" });
    }

    const users = await User.find({
      username: { $regex: query, $options: "i" },
      _id: { $ne: req.userId }
    }).select("username profilePic");

    res.status(200).json(users);

  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};


// ======================================
// 🖼 UPDATE PROFILE
// ======================================
exports.updateProfile = async (req, res) => {
  try {
    const { username, bio } = req.body;

    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({ msg: "User not found" });
    }

    if (username && username !== user.username) {
      const existing = await User.findOne({ username });
      if (existing) {
        return res.status(400).json({ msg: "Username already taken" });
      }
      user.username = username;
    }

    if (bio) user.bio = bio;

    if (req.file) {
      user.profilePic = req.file.path;
    }

    await user.save();

    res.status(200).json(user);

  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};


// ======================================
// 📊 USER STATS
// ======================================
exports.getUserStats = async (req, res) => {
  try {
    const userId = req.params.id;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ msg: "User not found" });
    }

    const postsCount = await Post.countDocuments({ user: userId });

    const likesReceived = await Post.aggregate([
      { $match: { user: user._id } },
      { $project: { likeCount: { $size: "$likes" } } },
      { $group: { _id: null, totalLikes: { $sum: "$likeCount" } } }
    ]);

    res.status(200).json({
      posts: postsCount,
      followers: user.followers.length,
      following: user.following.length,
      likes: likesReceived[0]?.totalLikes || 0
    });

  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};