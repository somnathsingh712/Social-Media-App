// const router = require("express").Router();
// const User = require("../models/User");
// const bcrypt = require("bcryptjs");
// const jwt = require("jsonwebtoken");

// router.post("/register", async (req, res) => {
//   const hashed = await bcrypt.hash(req.body.password, 10);
//   const user = await User.create({ ...req.body, password: hashed });
//   res.json(user);
// });

// router.post("/login", async (req, res) => {
//   const user = await User.findOne({ email: req.body.email });
//   const match = await bcrypt.compare(req.body.password, user.password);

//   if (!match) return res.status(401).json("Invalid credentials");

//   const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);
//   res.json({ token, user });
// });

// module.exports = router;


const router = require("express").Router();
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// 🔐 REGISTER
router.post("/register", async (req, res) => {
  try {
    const { username, email, password } = req.body;

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      username,
      email,
      password: hashedPassword
    });

    const savedUser = await newUser.save();

    res.status(201).json(savedUser);
  } catch (err) {
    res.status(500).json(err.message);
  }
});

// 🔐 LOGIN
router.post("/login", async (req, res) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    if (!user) return res.status(404).json("User not found");

    const valid = await bcrypt.compare(
      req.body.password,
      user.password
    );
    if (!valid) return res.status(401).json("Wrong password");

    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "3d" }
    );

    res.status(200).json({
      user: {
        id: user._id,
        username: user.username,
        email: user.email
      },
      token
    });
  } catch (err) {
    res.status(500).json(err.message);
  }
});

module.exports = router;
