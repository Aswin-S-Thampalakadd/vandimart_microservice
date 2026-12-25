require("dotenv").config();
const cors = require("cors");

const express = require("express");
const authRoutes = require("./src/routes/auth.routes");
const serviceAuthRoutes = require("./src/routes/service-auth.routes");

const app = express();

app.use(express.json());
app.use(cors());

app.get("/health", (req, res) => {
  res.json({
    service: "auth-service",
    status: "healthy",
  });
});

app.use("/auth", authRoutes);
app.use("/oauth", serviceAuthRoutes);

const PORT = process.env.PORT || 5003;

app.listen(PORT, () => {
  console.log(`Auth Service running on port ${PORT}`);
});
