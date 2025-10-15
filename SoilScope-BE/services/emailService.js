import transporter from '../config/mailer.js';

export async function sendResetCode(email, code) {
  await transporter.sendMail({
    from: `"SoilScope Support" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: 'Your SoilScope Password Reset Code',
    text: `Your password reset code is: ${code}. It will expire in 15 minutes.`
  });
}
