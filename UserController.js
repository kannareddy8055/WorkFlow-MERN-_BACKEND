const UserModel = require("./UsersModel");
const jwt = require("jsonwebtoken");
const dotenv = require("dotenv");
dotenv.config();
const JWT_SECRET = "mySuperSecretKey123";
// Middleware to validate signup inputs
const verifyingSignUpInputs = (req, res, next) => {
    const { name, email, password, confirmPassword, role } = req.body;
    console.log("Verifying signup inputs...", req.body);

    if (!name || !email || !password || !confirmPassword || !role) {
        return res.status(400).json({
            status: "fail",
            message: "All fields are required"
        });
    }

    if (password !== confirmPassword) {
        return res.status(400).json({
            status: "fail",
            message: "Passwords do not match"
        });
    }

    next();
};

// Handler to create a user
const createUserHandler = async (req, res) => {
    console.log("Creating user...");
    try {
        const { name, email, password, role } = req.body;
        console.log("User details:", { name, email, password, role});
        const user = await UserModel.create({ name, email, password, role });
        console.log("User created:", user);
        res.status(201).json({
            status: "success",
            message: "User created successfully",
            user
        });
    } catch (error) {
        console.error("Error creating user:", error);
        let message = "Internal server error";
        if (error.code === 11000) {
            message = `Duplicate value for field: ${Object.keys(error.keyPattern).join(", ")}`;
        }
        res.status(500).json({
            status: "error",
            message,
            error: error.message
        });
    }
};

const verifyingLoginInputs = (req, res, next) => {
    const { email, password, role } = req.body;
    console.log("Verifying login inputs...", req.body);

    if ( !email || !password || !role ) {
        return res.status(400).json({
            status: "fail",
            message: "All fields are required"
        });
    } 

    next();
};

const verifyLoginDetails = async (req, res) => {
    try {
        const { email, password, role } = req.body;
        console.log("Login details:", { email, password, role });
        const User = await UserModel.findOne({ email, password, role });
        console.log("User found:", User);
        if(!User){
            res.status(404).json({
                status: "login failed",
                message: "Invalid email or password"
            })
        } else {
            const jwtToken = jwt.sign({ id: User.id }, JWT_SECRET, { expiresIn: "10h" });
            res.cookie("jwt", jwtToken, {
            httpOnly: true,
            secure: false, // set to true in production (HTTPS)
            sameSite: "lax"
        });
            res.status(200).json({
                status: "success",
                message: "Login successful",
                user: { id: User.id,email: User.email, role: User.role },
                jwtToken,
            })
        }
    } catch (err) {
        console.log("Error during login:", err);
        res.status(404).json({
            status: "Error",
            message: err.message
        })
        
    }
};

const requestByWhichUser = async (req, res) => {
  try {
    const user = await UserModel.findById(req.params.id);
    if (!user){
         res.status(404).json({
             status: "fail",
              message: "User for this request not found"
         });
    } else{
        res.status(200).json({
          status: "success",
          user,
        });
    }
  } catch (err) {
    res.status(401).json({ status: "error", message: err.message });
  }
};

module.exports = { verifyingSignUpInputs, createUserHandler, verifyLoginDetails, verifyingLoginInputs, requestByWhichUser};