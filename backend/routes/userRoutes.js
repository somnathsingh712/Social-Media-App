const router = require("express").Router();
const authMiddleware = require("../middleware/authMiddleware");
const upload = require("../middleware/upload");
const userController = require("../controllers/userController");


// ======================================
// 🔄 FOLLOW / UNFOLLOW
// ======================================
router.put(
  "/follow/:id",
  authMiddleware,
  userController.toggleFollow
);


// ======================================
// 👥 GET FOLLOWERS
// ======================================
router.get(
  "/:id/followers",
  authMiddleware,
  userController.getFollowers
);


// ======================================
// 👥 GET FOLLOWING
// ======================================
router.get(
  "/:id/following",
  authMiddleware,
  userController.getFollowing
);


// ======================================
// 🔔 GET NOTIFICATIONS
// ======================================
router.get(
  "/notifications",
  authMiddleware,
  userController.getNotifications
);


// ======================================
// 🔴 GET UNREAD COUNT
// ======================================
router.get(
  "/notifications/unread",
  authMiddleware,
  userController.getUnreadCount
);


// ======================================
// ✅ MARK NOTIFICATION AS READ
// ======================================
router.put(
  "/notifications/:id/read",
  authMiddleware,
  userController.markAsRead
);


// ======================================
// 🔍 SEARCH USERS
// ======================================
router.get(
  "/search",
  authMiddleware,
  userController.searchUsers
);


// ======================================
// 🖼 UPDATE PROFILE
// ======================================
router.put(
  "/update",
  authMiddleware,
  upload.single("image"),
  userController.updateProfile
);


// ======================================
// 📊 USER STATS
// ======================================
router.get(
  "/:id/stats",
  authMiddleware,
  userController.getUserStats
);


module.exports = router;