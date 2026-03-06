// const mongoose = require("mongoose");

// const postSchema = new mongoose.Schema({
//   user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
//   caption: String,
//   image: String,
//   likes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
//   comments: [{
//     user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
//     text: String
//   }]
// });

// module.exports = mongoose.model("Post", postSchema);

// const mongoose = require("mongoose");

// const postSchema = new mongoose.Schema(
//   {
//     user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
//     caption: String,
//     image: String,
//     likes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
//     comments: [
//       {
//         user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
//         text: String
//       }
//     ]
//   },
//   { timestamps: true } // ✅ THIS FIXES THE 500 ERROR
// );

// module.exports = mongoose.model("Post", postSchema);


// const mongoose = require("mongoose");

// const postSchema = new mongoose.Schema(
//   {
//     caption: {
//       type: String
//     },
//     user: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "User"
//     },
//     likes: [
//       {
//         type: mongoose.Schema.Types.ObjectId,
//         ref: "User"
//       }
//     ]
//   },
//   { timestamps: true }
// );

// module.exports = mongoose.model("Post", postSchema);


const mongoose = require("mongoose");

const postSchema = new mongoose.Schema(
  {
    caption: String,

    image: {
    type: String
    },



    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    },

    likes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
      }
    ],

    comments: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User"
        },
        text: String,
        createdAt: {
          type: Date,
          default: Date.now
        }
      }
    ]
  },
  { timestamps: true }
);

module.exports = mongoose.model("Post", postSchema);
