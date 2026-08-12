import nodemailer from "nodemailer";

const emailConfig = {
  host: process.env.SMTP_HOST || process.env.EMAIL_HOST || "localhost",
  port: Number(process.env.SMTP_PORT || process.env.EMAIL_PORT || 1025),
  secure: (process.env.SMTP_SECURE || process.env.EMAIL_SECURE) === "true",
  user: process.env.SMTP_USER || process.env.EMAIL_USER,
  pass: process.env.SMTP_PASS || process.env.EMAIL_PASS,
  from: process.env.SMTP_FROM || process.env.EMAIL_FROM || "noreply@saviya.lk",
};

// Email transporter configuration
// In production, use environment variables for credentials (Gmail, SendGrid, or custom SMTP)
const transporter = nodemailer.createTransport({
  // Option 1: Gmail (requires "App Password" if 2FA enabled)
  // service: "gmail",
  // auth: {
  //   user: process.env.GMAIL_USER,
  //   pass: process.env.GMAIL_PASSWORD,
  // },

  // Option 2: Custom SMTP server (SendGrid, Mailgun, AWS SES, etc.)
  host: emailConfig.host,
  port: emailConfig.port,
  secure: emailConfig.secure,
  auth: emailConfig.user
    ? {
        user: emailConfig.user,
        pass: emailConfig.pass,
      }
    : undefined,
  connectionTimeout: 10000,
  greetingTimeout: 10000,
  socketTimeout: 10000,
});

// Email templates
const emailTemplates = {
  // Organisation registration confirmation
  orgRegistrationConfirm: (org) => ({
    subject: "Saviya: Your organisation registration has been received",
    html: `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg,#2f4a33,#4a6b50); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
          <h1 style="margin: 0; font-size: 28px;">Saviya Relief Network</h1>
          <p style="margin: 8px 0 0; opacity: 0.9; font-size: 14px;">Thank you for registering</p>
        </div>
        <div style="background: #fff; padding: 30px; border-radius: 0 0 8px 8px; border: 1px solid #e6e9e4;">
          <p style="color: #27302a; font-size: 15px; line-height: 1.6;">
            Hello <strong>${org.contactPerson || org.orgName}</strong>,
          </p>
          <p style="color: #46514a; font-size: 14px; line-height: 1.6;">
            We received your registration for <strong>${org.orgName}</strong>. Our admin team is reviewing your documents and will notify you within <strong>24-48 hours</strong> once your account has been verified.
          </p>
          <div style="background: #eef2fb; border-left: 4px solid #3455a4; padding: 16px; margin: 20px 0; border-radius: 4px;">
            <p style="margin: 0; color: #3455a4; font-size: 13px;">
              <strong>What to expect:</strong><br/>
              We'll verify your registration documents and credentials to ensure they meet our standards. Once approved, you'll be able to log in and start creating relief campaigns.
            </p>
          </div>
          <p style="color: #46514a; font-size: 14px; line-height: 1.6;">
            If you have questions, contact us at <strong>support@saviya.lk</strong>
          </p>
          <p style="color: #8a948b; font-size: 12px; margin-top: 20px; border-top: 1px solid #e6e9e4; padding-top: 20px;">
            Saviya Relief Network · Colombo, Sri Lanka · www.saviya.lk
          </p>
        </div>
      </div>
    `,
  }),

  // Volunteer registration confirmation
  volunteerRegistrationConfirm: (volunteer) => ({
    subject: "Saviya: Welcome! Your volunteer registration is under review",
    html: `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg,#2f4a33,#4a6b50); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
          <h1 style="margin: 0; font-size: 28px;">Saviya Relief Network</h1>
          <p style="margin: 8px 0 0; opacity: 0.9; font-size: 14px;">Welcome, Volunteer!</p>
        </div>
        <div style="background: #fff; padding: 30px; border-radius: 0 0 8px 8px; border: 1px solid #e6e9e4;">
          <p style="color: #27302a; font-size: 15px; line-height: 1.6;">
            Hello <strong>${volunteer.name}</strong>,
          </p>
          <p style="color: #46514a; font-size: 14px; line-height: 1.6;">
            Thank you for registering as a volunteer! We're reviewing your profile to match you with the right tasks based on your skills and availability.
          </p>
          <div style="background: #faeeda; border-left: 4px solid #8a5c00; padding: 16px; margin: 20px 0; border-radius: 4px;">
            <p style="margin: 0; color: #8a5c00; font-size: 13px;">
              <strong>Your profile:</strong><br/>
              Skills: ${volunteer.skills?.join(", ") || "Not specified"}<br/>
              Availability: ${volunteer.availability?.join(", ") || "Not specified"}<br/>
              Location: ${volunteer.district || "Not specified"}
            </p>
          </div>
          <p style="color: #46514a; font-size: 14px; line-height: 1.6;">
            Once our team approves your profile, you'll receive an email confirming your access. You can then log in and start volunteering immediately!
          </p>
          <p style="color: #8a948b; font-size: 12px; margin-top: 20px; border-top: 1px solid #e6e9e4; padding-top: 20px;">
            Questions? Email support@saviya.lk · Saviya Relief Network
          </p>
        </div>
      </div>
    `,
  }),

  // Donor registration confirmation
  donorRegistrationConfirm: (donor) => ({
    subject: "Saviya: Welcome! Your account is ready",
    html: `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg,#2f4a33,#4a6b50); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
          <h1 style="margin: 0; font-size: 28px;">Saviya Relief Network</h1>
          <p style="margin: 8px 0 0; opacity: 0.9; font-size: 14px;">Start making a difference</p>
        </div>
        <div style="background: #fff; padding: 30px; border-radius: 0 0 8px 8px; border: 1px solid #e6e9e4;">
          <p style="color: #27302a; font-size: 15px; line-height: 1.6;">
            Hello <strong>${donor.name}</strong>,
          </p>
          <p style="color: #46514a; font-size: 14px; line-height: 1.6;">
            Welcome to Saviya! Your account is ready and you can start browsing active disaster campaigns and making donations right away.
          </p>
          <div style="background: #e6efe6; border-left: 4px solid #618764; padding: 16px; margin: 20px 0; border-radius: 4px;">
            <p style="margin: 0; color: #2f4a33; font-size: 13px;">
              <strong>Get started:</strong><br/>
              1. Log in to your account<br/>
              2. Browse active campaigns<br/>
              3. Make your first donation<br/>
              4. Track your impact with real-time updates
            </p>
          </div>
          <p style="color: #8a948b; font-size: 12px; margin-top: 20px; border-top: 1px solid #e6e9e4; padding-top: 20px;">
            Saviya Relief Network · Colombo, Sri Lanka · www.saviya.lk
          </p>
        </div>
      </div>
    `,
  }),

  // Organisation approved
  orgApproved: (org) => ({
    subject: "Saviya: Your organisation has been approved! 🎉",
    html: `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg,#2f6b41,#4a9060); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
          <h1 style="margin: 0; font-size: 28px;">✓ Approved</h1>
          <p style="margin: 8px 0 0; opacity: 0.9; font-size: 14px;">Your organisation is now verified</p>
        </div>
        <div style="background: #fff; padding: 30px; border-radius: 0 0 8px 8px; border: 1px solid #e6e9e4;">
          <p style="color: #27302a; font-size: 15px; line-height: 1.6;">
            Hello <strong>${org.contactPerson || org.orgName}</strong>,
          </p>
          <p style="color: #46514a; font-size: 14px; line-height: 1.6;">
            Great news! Your organisation <strong>${org.orgName}</strong> has been verified and approved. You can now log in and start creating disaster relief campaigns.
          </p>
          <div style="text-align: center; margin: 24px 0;">
            <a href="${process.env.FRONTEND_URL}/login" style="display: inline-block; padding: 12px 28px; background: #618764; color: white; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 14px;">
              Log in to get started
            </a>
          </div>
          <p style="color: #8a948b; font-size: 12px; margin-top: 20px; border-top: 1px solid #e6e9e4; padding-top: 20px;">
            Saviya Relief Network · Colombo, Sri Lanka
          </p>
        </div>
      </div>
    `,
  }),

  // Volunteer approved
  volunteerApproved: (volunteer) => ({
    subject: "Saviya: You're approved! Start volunteering now",
    html: `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg,#2f6b41,#4a9060); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
          <h1 style="margin: 0; font-size: 28px;">✓ Approved</h1>
          <p style="margin: 8px 0 0; opacity: 0.9; font-size: 14px;">Your volunteer profile is active</p>
        </div>
        <div style="background: #fff; padding: 30px; border-radius: 0 0 8px 8px; border: 1px solid #e6e9e4;">
          <p style="color: #27302a; font-size: 15px; line-height: 1.6;">
            Hello <strong>${volunteer.name}</strong>,
          </p>
          <p style="color: #46514a; font-size: 14px; line-height: 1.6;">
            Excellent! Your volunteer profile has been approved. Relief organisations can now see your profile and assign tasks to you based on your skills and availability.
          </p>
          <div style="text-align: center; margin: 24px 0;">
            <a href="${process.env.FRONTEND_URL}/login" style="display: inline-block; padding: 12px 28px; background: #618764; color: white; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 14px;">
              Log in to your dashboard
            </a>
          </div>
          <p style="color: #8a948b; font-size: 12px; margin-top: 20px; border-top: 1px solid #e6e9e4; padding-top: 20px;">
            Saviya Relief Network · Ready to help
          </p>
        </div>
      </div>
    `,
  }),
  passwordReset: ({ name, resetUrl }) => ({
    subject: "Saviya: Reset your password",
    html: `<div style="font-family:'Segoe UI',Tahoma,sans-serif;max-width:600px;margin:0 auto"><div style="background:#0A2947;color:#fff;padding:26px;text-align:center"><h1>Saviya Relief Network</h1></div><div style="padding:30px;border:1px solid #D8E0E7"><p>Hello <strong>${name}</strong>,</p><p>We received a request to reset your password. This link expires in one hour.</p><p style="text-align:center;margin:26px"><a href="${resetUrl}" style="padding:12px 26px;background:#146C94;color:#fff;text-decoration:none;border-radius:8px">Reset password</a></p><p>If you did not request this, you can safely ignore this email.</p></div></div>`,
  }),
  volunteerTaskReminder: ({ name, task }) => ({
    subject: `Saviya: Task reminder — ${task.title}`,
    html: `<div style="font-family:'Segoe UI',Tahoma,sans-serif;max-width:600px;margin:0 auto"><div style="background:#0A2947;color:#fff;padding:24px"><h1 style="margin:0">Upcoming volunteer task</h1></div><div style="padding:28px;border:1px solid #D8E0E7"><p>Hello <strong>${name}</strong>,</p><p>Your task <strong>${task.title}</strong> is scheduled within the next two hours.</p><p><strong>Time:</strong> ${new Date(task.scheduledTime).toLocaleString("en-LK", { timeZone: "Asia/Colombo" })}<br/><strong>Location:</strong> ${task.location || "To be confirmed"}</p><p>Please log in to Saviya to review the instructions.</p></div></div>`,
  }),
};

// Send email utility
export const sendEmail = async (to, templateKey, data) => {
  try {
    const template = emailTemplates[templateKey];
    if (!template) {
      console.error(`Email template '${templateKey}' not found`);
      return false;
    }

    const { subject, html } = template(data);

    const mailOptions = {
      from: emailConfig.from,
      to,
      subject,
      html,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`✓ Email sent: ${templateKey} to ${to} (${info.messageId})`);
    return true;
  } catch (error) {
    console.error(`✗ Email failed (${templateKey}):`, error.message);
    // Don't throw — email failure shouldn't block registration
    return false;
  }
};

export const verifyEmailTransport = () => transporter.verify();

export default sendEmail;
