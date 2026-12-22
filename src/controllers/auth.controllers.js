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
    
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "1h" });

      await sendEmail({
        to: email,
        subject: "Welcome to Perplexity!",
        text: `Hello ${userName},\n\nThank you for registering at Perplexity. We're excited to have you on board!\n\nBest regards,\nThe Perplexity Team`,  
        html: `<p>Hello ${userName},</p><p>Thank you for registering at Perplexity. We're excited to have you on board!</p><p>Best regards,<br>The Perplexity Team</p>`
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