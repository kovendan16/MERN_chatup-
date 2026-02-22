import nodemailer from 'nodemailer';

// Create transporter
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: process.env.SMTP_PORT || 587,
    secure: false,
    auth: {
      user: process.env.SMTP_EMAIL,
      pass: process.env.SMTP_PASSWORD
    }
  });
};

// Send verification email
export const sendVerificationEmail = async (email, name, verificationUrl) => {
  const transporter = createTransporter();

  const message = {
    from: `${process.env.FROM_NAME || 'Text Me Up'} <${process.env.FROM_EMAIL || process.env.SMTP_EMAIL}>`,
    to: email,
    subject: 'Verify Your Email - Text Me Up',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Verify Your Email</title>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f5f5f5; }
          .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 10px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px 20px; text-align: center; }
          .header h1 { color: #ffffff; margin: 0; font-size: 28px; }
          .content { padding: 40px 30px; }
          .content h2 { color: #333333; margin-top: 0; }
          .content p { color: #666666; line-height: 1.6; font-size: 16px; }
          .button { display: inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #ffffff; text-decoration: none; padding: 15px 40px; border-radius: 50px; font-weight: bold; font-size: 16px; margin: 20px 0; }
          .button:hover { opacity: 0.9; }
          .footer { background-color: #f8f9fa; padding: 20px; text-align: center; color: #999999; font-size: 14px; }
          .link { word-break: break-all; color: #667eea; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Text Me Up</h1>
          </div>
          <div class="content">
            <h2>Hello ${name}!</h2>
            <p>Thank you for signing up for Text Me Up. To complete your registration and start chatting, please verify your email address by clicking the button below:</p>
            <div style="text-align: center;">
              <a href="${verificationUrl}" class="button">Verify Email</a>
            </div>
            <p>Or copy and paste this link into your browser:</p>
            <p class="link">${verificationUrl}</p>
            <p>This link will expire in 24 hours for security reasons.</p>
            <p>If you didn't create an account with Text Me Up, you can safely ignore this email.</p>
          </div>
          <div class="footer">
            <p>&copy; ${new Date().getFullYear()} Text Me Up. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `
  };

  await transporter.sendMail(message);
};

// Send password reset email
export const sendPasswordResetEmail = async (email, name, resetUrl) => {
  const transporter = createTransporter();

  const message = {
    from: `${process.env.FROM_NAME || 'Text Me Up'} <${process.env.FROM_EMAIL || process.env.SMTP_EMAIL}>`,
    to: email,
    subject: 'Password Reset - Text Me Up',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Reset Your Password</title>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f5f5f5; }
          .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 10px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
          .header { background: linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%); padding: 40px 20px; text-align: center; }
          .header h1 { color: #ffffff; margin: 0; font-size: 28px; }
          .content { padding: 40px 30px; }
          .content h2 { color: #333333; margin-top: 0; }
          .content p { color: #666666; line-height: 1.6; font-size: 16px; }
          .button { display: inline-block; background: linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%); color: #ffffff; text-decoration: none; padding: 15px 40px; border-radius: 50px; font-weight: bold; font-size: 16px; margin: 20px 0; }
          .button:hover { opacity: 0.9; }
          .footer { background-color: #f8f9fa; padding: 20px; text-align: center; color: #999999; font-size: 14px; }
          .link { word-break: break-all; color: #ff6b6b; }
          .warning { background-color: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0; border-radius: 4px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Text Me Up</h1>
          </div>
          <div class="content">
            <h2>Hello ${name}!</h2>
            <p>We received a request to reset your password. Click the button below to create a new password:</p>
            <div style="text-align: center;">
              <a href="${resetUrl}" class="button">Reset Password</a>
            </div>
            <p>Or copy and paste this link into your browser:</p>
            <p class="link">${resetUrl}</p>
            <div class="warning">
              <strong>Important:</strong> This link will expire in 1 hour for security reasons.
            </div>
            <p>If you didn't request a password reset, you can safely ignore this email. Your password will remain unchanged.</p>
          </div>
          <div class="footer">
            <p>&copy; ${new Date().getFullYear()} Text Me Up. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `
  };

  await transporter.sendMail(message);
};

// Send welcome email
export const sendWelcomeEmail = async (email, name) => {
  const transporter = createTransporter();

  const message = {
    from: `${process.env.FROM_NAME || 'Text Me Up'} <${process.env.FROM_EMAIL || process.env.SMTP_EMAIL}>`,
    to: email,
    subject: 'Welcome to Text Me Up!',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Welcome to Text Me Up</title>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f5f5f5; }
          .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 10px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px 20px; text-align: center; }
          .header h1 { color: #ffffff; margin: 0; font-size: 28px; }
          .content { padding: 40px 30px; }
          .content h2 { color: #333333; margin-top: 0; }
          .content p { color: #666666; line-height: 1.6; font-size: 16px; }
          .features { display: flex; flex-wrap: wrap; gap: 20px; margin: 30px 0; }
          .feature { flex: 1; min-width: 150px; text-align: center; padding: 20px; background-color: #f8f9fa; border-radius: 10px; }
          .feature-icon { font-size: 40px; margin-bottom: 10px; }
          .feature h3 { margin: 10px 0; color: #333333; font-size: 16px; }
          .footer { background-color: #f8f9fa; padding: 20px; text-align: center; color: #999999; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Text Me Up</h1>
          </div>
          <div class="content">
            <h2>Welcome, ${name}!</h2>
            <p>Your email has been verified successfully. You're now ready to start connecting with friends and family on Text Me Up!</p>
            <div class="features">
              <div class="feature">
                <div class="feature-icon">💬</div>
                <h3>Real-time Chat</h3>
              </div>
              <div class="feature">
                <div class="feature-icon">📹</div>
                <h3>Video Calls</h3>
              </div>
              <div class="feature">
                <div class="feature-icon">👥</div>
                <h3>Group Chats</h3>
              </div>
            </div>
            <p>Get started by adding contacts or creating a group chat. We're excited to have you on board!</p>
          </div>
          <div class="footer">
            <p>&copy; ${new Date().getFullYear()} Text Me Up. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `
  };

  await transporter.sendMail(message);
};
