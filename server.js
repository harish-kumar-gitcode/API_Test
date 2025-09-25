require("dotenv").config();
const express = require("express");
const app = express();
const PORT = process.env.PORT;
const jwt = require("jsonwebtoken");
const cors = require("cors");

//Configuring the middleware's
app.use(express.json());
app.use(cors());

//Authorization middleware.
function authMiddleware(req, res, next) {
  const token = req.headers["authorization"]?.split(" ")[1]; //Bearer: Token

  if (!token) return res.status(401).json({ message: "Access Denied" });

  try {
    const tokenDecoded = jwt.verify(token, process.env.SECRET_KEY);
    req.user = tokenDecoded;
    next();
  } catch (err) {
    res.status(403).json({ message: "Invalid or expired token." });
  }
}

//Login route
app.post("/login", (req, res) => {
  const { username, password } = req.body;

  if (username === "admin" && password === "1234") {
    const token = jwt.sign({ username }, process.env.SECRET_KEY, {
      expiresIn: "1h",
    });

    //Sending the token to the user.
    return res.status(200).json({ message: "Login Successful", token });
  }
  return res.status(401).json({ message: "Unauthorized/Invalid Credentials." });
});

//Protected Route.
app.get("/dashboard", authMiddleware, (req, res) => {
  res.json({
    message: `Welcome ${req.user.username}, this is a protected route.`,
  });
});

app.listen(PORT, (err) => {
  if (!err) console.log("Server is running on PORT:", PORT);
  else console.log("Error:", err);
});
