const express = require("express");
const app = express();
const mongoose = require("mongoose");
const dotenv = require("dotenv");
dotenv.config();
app.use(express.json());
const { DB_USER, DB_PASSWORD } = process.env;
const dbUrl = `mongodb+srv://${DB_USER}:${DB_PASSWORD}@cluster0.gkooz8p.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`
const cors = require("cors");
const { verifyingSignUpInputs, createUserHandler, verifyLoginDetails, verifyingLoginInputs, requestByWhichUser } = require("./UserController.js")

const requestRoutes = require("./RequestRoutes.js");
const approvalChainRoutes = require("./ApprovalChainRoutes.js");


app.use(
  cors({
    origin: "https://workflow-frontend-s3ui.vercel.app/",
    credentials: true,
  })
);

mongoose.connect(dbUrl).then(() => {
    console.log("Database connected successfully")
}).catch((error) => {
    console.error("Database connection failed:", error)
})

app.post("/signup", verifyingSignUpInputs, createUserHandler);
app.post("/login", verifyingLoginInputs, verifyLoginDetails);
app.get("/request/user/:id", requestByWhichUser);

app.use("/requests", requestRoutes);

app.use("/approval-chains", approvalChainRoutes);



app.use(function(req, res) {
    res.status(404).json({
        status: "fail",
        message: "404 page not found"
    })
})

const PORT = process.env.PORT || 5000

app.listen(PORT, function () {
    console.log(`Server is running on ${PORT} port`)
})