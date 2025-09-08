const bcrypt = require('bcrypt');
const Admin = require('../models/Admin');
const express = require('express');
const router = express.Router();
const jwt = require("jsonwebtoken");
const JWT_SECRET = 'nermine';
const nodemailer = require('nodemailer');
const crypto = require('crypto');



const emailpassword="zrda nxux ifzg qomc"
router.post("/login", async (req, res) => {
    const { email, password } = req.body;
  
    const user = await Admin.findOne({ email });
    if (!user) {
      return res.json({ error: "Admin Not found" });
    }
    if (await bcrypt.compare(password, user.password)) {
      const token = jwt.sign({ email: user.email }, JWT_SECRET, {
        expiresIn: "1h",
      });
  
      if (res.status(201)) {
        return res.json({ logged_in: true, token: token });
      } else {
        return res.json({ error: "error" });
      }
    }
    res.json({ status: "error", error: "InvAlid Password" });
  });



  router.post("/forgot-password", async (req, res) => {
    const { email } = req.body;


    try {
        const user = await Admin.findOne({ email });
        if (!user) {
            console.log(`User not found for email: ${email}`);
            return res.status(404).json({ error: "User not found" });
        }
        
        const resetToken = crypto.randomBytes(32).toString("hex");
        const tokenExpiry = Date.now() + 3600000; 

        user.resetPasswordToken = resetToken;
        user.resetPasswordExpires = tokenExpiry;

        console.log("User before saving reset token:", user);

        await user.save();
        
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: 'nerminehadjmohamed1@gmail.com', 
                pass:emailpassword, 
            },
        });

        const resetLink = `http://localhost:3000/reset-password/${resetToken}`;

        const mailOptions = {
            to: user.email,
            from: 'nerminehadjmohamed1@gmail.com',
            subject: 'Password Reset',
            text: `You are receiving this email because you (or someone else) have requested a password reset for your account.\n\n
                   Please click on the following link, or paste it into your browser to complete the process:\n\n
                   ${resetLink}\n\n
                   If you did not request this, please ignore this email and your password will remain unchanged.\n`,
        };

        console.log("Sending mail with options:", mailOptions);

        await transporter.sendMail(mailOptions);
        
        res.status(200).json({ message: 'Password reset link sent to your email.' });
    } catch (error) {
        console.error("Error in /forgot-password:", error); 
        res.status(500).json({ error: 'Internal server error.' });
    }
});


  router.post("/reset-password/:token", async (req, res) => {
    const { token } = req.params;
    const { newPassword } = req.body;
    console.log(token)
    console.log(newPassword)
    try {
      const user = await Admin.findOne({
        resetPasswordToken: token,
        resetPasswordExpires: { $gt: Date.now() }, 
      });
  
      if (!user) {
        return res.status(400).json({ error: 'Invalid or expired token.' });
      }
  
      const hashedPassword = await bcrypt.hash(newPassword, 10);
      user.password = hashedPassword; 
      user.resetPasswordToken = undefined;
      user.resetPasswordExpires = undefined;
      await user.save();
  
      res.status(200).json({ message: 'Password reset successful.' });
    } catch (error) {
      res.status(500).json({ error: 'Internal server error.' });
    }
  });
  




  module.exports = router;