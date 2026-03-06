const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    // 👤 Receiver of notification
    to: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    // 👤 User who triggered notification
    from: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    // 🔔 Type of notification
    type: {
      type: String,
      enum: ["follow", "like", "comment"],
      required: true
    },

    // 📝 Related post (only for like/comment)
    post: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Post",
      default: null
    },

    // 📬 Read status
    read: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Notification", notificationSchema);