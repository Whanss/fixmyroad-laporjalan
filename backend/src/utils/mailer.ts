import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export const sendPasswordResetEmail = async (email: string, resetToken: string) => {
  const resetLink = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/reset-password?token=${resetToken}`;

  const mailOptions = {
    from: `"LaporJalan" <${process.env.SMTP_USER}>`,
    to: email,
    subject: 'Reset Kata Sandi Akun LaporJalan',
    html: `
      <div style="font-family: sans-serif; max-width: 500px; margin: 0 auto; color: #333; line-height: 1.6;">
        <h2>Permintaan Reset Kata Sandi</h2>
        <p>Halo,</p>
        <p>Kami menerima permintaan untuk mereset kata sandi akun LaporJalan Anda yang terhubung dengan email ini.</p>
        <p>Silakan klik tombol di bawah ini untuk membuat kata sandi baru. Tautan ini hanya berlaku selama 1 jam.</p>
        <div style="margin: 30px 0; text-align: center;">
          <a href="${resetLink}" style="background-color: #0d9488; color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">Reset Kata Sandi</a>
        </div>
        <p>Jika tombol di atas tidak berfungsi, salin dan tempel URL berikut ke browser Anda:</p>
        <p style="word-break: break-all; color: #0ea5e9; font-size: 14px;">${resetLink}</p>
        <hr style="border: 1px solid #eee; margin: 30px 0;" />
        <p style="font-size: 12px; color: #666;">Jika Anda tidak merasa melakukan permintaan ini, abaikan saja email ini. Kata sandi Anda akan tetap aman.</p>
      </div>
    `,
  };

  try {
    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
      console.log(`[MAILER MOCK] Password reset link for ${email}: ${resetLink}`);
      return;
    }
    await transporter.sendMail(mailOptions);
    console.log(`[MAILER] Password reset email sent to ${email}`);
  } catch (error) {
    console.error('[MAILER] Error sending email:', error);
    throw error;
  }
};
