import nodemailer from 'nodemailer';

// Email service for verification and promotional emails
class EmailService {
  private transporter: nodemailer.Transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_PASS,
      },
    });
  }

  // Generate a 6-digit verification code
  generateVerificationCode(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  // Send email verification code
  async sendVerificationEmail(email: string, verificationCode: string, userName?: string): Promise<void> {
    const mailOptions = {
      from: `"AgroIntel" <${process.env.GMAIL_USER}>`,
      to: email,
      subject: 'Verify Your AgroIntel Account',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f8fdf8;">
          <div style="background: linear-gradient(135deg, #16a34a 0%, #059669 100%); color: white; padding: 30px; border-radius: 12px; text-align: center; margin-bottom: 30px;">
            <h1 style="margin: 0; font-size: 28px; font-weight: bold;">🚜 AgroIntel</h1>
            <p style="margin: 10px 0 0 0; font-size: 16px; opacity: 0.9;">Your AI-Powered Farming Assistant</p>
          </div>
          
          <div style="background: white; padding: 30px; border-radius: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
            <h2 style="color: #16a34a; margin-top: 0;">Welcome to AgroIntel${userName ? `, ${userName}` : ''}!</h2>
            
            <p style="color: #374151; font-size: 16px; line-height: 1.6;">
              Thanks for joining our community of smart farmers and gardeners. To get started with your AI-powered farming assistant, please verify your email address.
            </p>
            
            <div style="background: #f3f4f6; padding: 25px; border-radius: 8px; text-align: center; margin: 25px 0;">
              <p style="color: #6b7280; margin-bottom: 10px; font-size: 14px;">Your verification code is:</p>
              <div style="background: #16a34a; color: white; font-size: 32px; font-weight: bold; padding: 15px; border-radius: 8px; letter-spacing: 4px; display: inline-block;">
                ${verificationCode}
              </div>
              <p style="color: #6b7280; margin-top: 10px; font-size: 12px;">This code expires in 10 minutes</p>
            </div>
            
            <p style="color: #374151; font-size: 14px; line-height: 1.6;">
              Once verified, you'll have access to:
            </p>
            <ul style="color: #374151; font-size: 14px; line-height: 1.6;">
              <li>🌱 AI Crop Advisory with personalized recommendations</li>
              <li>🐛 Smart Pest Detection and treatment guidance</li>
              <li>💰 Expense Tracking and financial insights</li>
              <li>🌤️ Weather Analysis with AI commentary</li>
              <li>🚜 Equipment Marketplace for farmers</li>
            </ul>
            
            <p style="color: #6b7280; font-size: 12px; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
              If you didn't create an account with AgroIntel, please ignore this email.
            </p>
          </div>
          
          <div style="text-align: center; margin-top: 30px; color: #6b7280; font-size: 12px;">
            <p>© 2025 AgroIntel - AI-Powered Agricultural Intelligence Platform</p>
          </div>
        </div>
      `,
    };

    try {
      await this.transporter.sendMail(mailOptions);
      console.log(`Verification email sent to ${email}`);
    } catch (error) {
      console.error('Error sending verification email:', error);
      throw new Error('Failed to send verification email');
    }
  }

  // Send welcome email for verified users
  async sendWelcomeEmail(email: string, userName: string, wantsPromotions: boolean): Promise<void> {
    const mailOptions = {
      from: `"AgroIntel Team" <${process.env.GMAIL_USER}>`,
      to: email,
      subject: 'Welcome to AgroIntel - Your Farming Journey Starts Now!',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f8fdf8;">
          <div style="background: linear-gradient(135deg, #16a34a 0%, #059669 100%); color: white; padding: 30px; border-radius: 12px; text-align: center; margin-bottom: 30px;">
            <h1 style="margin: 0; font-size: 28px; font-weight: bold;">🎉 Welcome to AgroIntel!</h1>
            <p style="margin: 10px 0 0 0; font-size: 16px; opacity: 0.9;">Your account is now verified and ready to use</p>
          </div>
          
          <div style="background: white; padding: 30px; border-radius: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
            <h2 style="color: #16a34a; margin-top: 0;">Hi ${userName}! 👋</h2>
            
            <p style="color: #374151; font-size: 16px; line-height: 1.6;">
              Your AgroIntel account is now active! You're all set to start your smart farming journey with AI-powered insights and recommendations.
            </p>
            
            <div style="background: #f0fdf4; border-left: 4px solid #16a34a; padding: 20px; margin: 25px 0;">
              <h3 style="color: #16a34a; margin-top: 0; font-size: 18px;">🚀 Get Started:</h3>
              <ul style="color: #374151; margin: 0; padding-left: 20px;">
                <li>Set up your farm or garden profile</li>
                <li>Get personalized crop recommendations</li>
                <li>Upload plant images for pest detection</li>
                <li>Track your farming expenses</li>
                <li>Connect with other farmers in the marketplace</li>
              </ul>
            </div>
            
            ${wantsPromotions ? `
            <div style="background: #eff6ff; border-left: 4px solid #3b82f6; padding: 20px; margin: 25px 0;">
              <h3 style="color: #3b82f6; margin-top: 0; font-size: 16px;">📧 Promotional Updates</h3>
              <p style="color: #374151; margin: 0; font-size: 14px;">
                Thanks for opting in to promotional emails! We'll send you updates about new features, farming tips, seasonal advice, and special offers for premium features.
              </p>
            </div>
            ` : `
            <div style="background: #f9fafb; border-left: 4px solid #6b7280; padding: 20px; margin: 25px 0;">
              <p style="color: #6b7280; margin: 0; font-size: 14px;">
                You've opted out of promotional emails. You'll only receive important account and security notifications.
              </p>
            </div>
            `}
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${process.env.APP_URL || 'https://your-app-url.replit.app'}" 
                 style="background: #16a34a; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
                Start Farming Smart →
              </a>
            </div>
            
            <p style="color: #6b7280; font-size: 12px; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
              Need help? Reply to this email or visit our support center.
            </p>
          </div>
          
          <div style="text-align: center; margin-top: 30px; color: #6b7280; font-size: 12px;">
            <p>© 2025 AgroIntel - AI-Powered Agricultural Intelligence Platform</p>
            ${wantsPromotions ? '<p><a href="#" style="color: #6b7280;">Unsubscribe from promotional emails</a></p>' : ''}
          </div>
        </div>
      `,
    };

    try {
      await this.transporter.sendMail(mailOptions);
      console.log(`Welcome email sent to ${email}`);
    } catch (error) {
      console.error('Error sending welcome email:', error);
      throw new Error('Failed to send welcome email');
    }
  }

  // Send promotional emails (for future use)
  async sendPromotionalEmail(email: string, userName: string, subject: string, content: string): Promise<void> {
    const mailOptions = {
      from: `"AgroIntel" <${process.env.GMAIL_USER}>`,
      to: email,
      subject: subject,
      html: content,
    };

    try {
      await this.transporter.sendMail(mailOptions);
      console.log(`Promotional email sent to ${email}`);
    } catch (error) {
      console.error('Error sending promotional email:', error);
      throw new Error('Failed to send promotional email');
    }
  }
}

export const emailService = new EmailService();