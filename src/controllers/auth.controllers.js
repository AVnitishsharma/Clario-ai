import userModel from "../model/user.model.js";
import jwt from "jsonwebtoken";
import { sendEmail } from "../services/mail.service.js";

export const registerUser = async (req, res) => {
  try {
    const { userName, email, password } = req.body;

    const existingUser = await userModel.findOne({ 
      $or: [{ email }, { userName }] 
    });

    if (existingUser) {
      return res.status(400).json({ 
        message: "User or email already exists",
        status: false,
        error: "Email or username already exists"
      });
    } 

    const user = await userModel.create({ userName, email, password });
    
    const token = jwt.sign({ email: user.email }, process.env.JWT_SECRET);

      await sendEmail({
        to: email,
        subject: "Welcome to Perplexity!",
        html: 
          `<p>Hello ${userName},</p><p>Thank you for registering at Perplexity. We're excited to have you on board!</p>
        
          <p>Please verify your email address by clicking the link below:</p>
          <p><a href="http://localhost:3000/api/auth/verify-email?token=${token}">Verify Email</a></p>
          <p>If you did not create an account, please ignore this email.</p>  
          
          <p>Best regards,<br>The Perplexity Team</p>`
      });

    res.status(201).json({
      message: "User registered successfully", 
      user: {
        id: user._id,
        userName: user.userName,
        email: user.email
      },
      token,
    });

  } catch (error) {
    res.status(400).json({ 
      message: "Error registering user",
      error: error.message,
      stack: error.stack
    });
  }
};


export const verifyEmail = async (req, res) => {
  try {
    const { token } = req.query;

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await userModel.findOne({ email: decoded.email });

    if (!user) {
      return res.status(404).json({ 
        message: "User not found",
        status: false
      });
    }

    user.verified = true;
    await user.save();

    const htmlContent = `
      <h1>Email Verified Successfully</h1>
      <p>Thank you for verifying your email address. You can now log in to your account.</p>

      <a href="http://localhost:3000/api/auth/login">Go to Login</a>
    `;

    res.send(htmlContent);

    res.status(200).json({ 
      message: "Email verified successfully",
      status: true
    });

  } catch (error) {
    res.status(400).json({ 
      message: "Error verifying email",
      error: error.message
    });
  }
};


export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await userModel.findOne({ email });

    if (!user) {
      return res.status(404).json({ 
        message: "User not found",
        status: false
      });
    }

    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      return res.status(401).json({ 
        message: "Invalid credentials",
        status: false
      });
    }

    if (!user.verified) {
      return res.status(403).json({ 
        message: "Email not verified",
        status: false
      });
    }

    const token = jwt.sign({ 
        id: user._id, email: user.email 
      }, process.env.JWT_SECRET, { 
        expiresIn: "1d" 
    });

    res.cookie("token", token, { httpOnly: true });

    res.status(200).json({
      message: "Login successful",
      user: {
        id: user._id,
        userName: user.userName,
        email: user.email
      },
      token,
    });

  } catch (error) {
    res.status(400).json({ 
      message: "Error logging in",
      error: error.message
    });
  }
};

export const getMe = async (req, res) => {
  const userId = req.user.id;

  try {
    const user = await userModel.findById(userId).select("-password");
    if (!user) {
      return res.status(404).json({ 
        message: "User not found",
        status: false
      });
    }

    res.status(200).json({
      message: "User details fetched successfully",
      user,
      status: true
     });

  } catch (error) {
    res.status(400).json({ 
      message: "Error fetching user details",
      error: error.message
    });
  }
};