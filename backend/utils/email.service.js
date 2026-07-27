const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
  // Config nodemailer transporter
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.mailtrap.io',
    port: process.env.SMTP_PORT || 2525,
    auth: {
      user: process.env.SMTP_USER || '',
      pass: process.env.SMTP_PASS || '',
    },
  });

  const message = {
    from: `${process.env.FROM_NAME || 'SkillSwap'} <${process.env.FROM_EMAIL || 'noreply@skillswap.com'}>`,
    to: options.email,
    subject: options.subject,
    text: options.message,
    html: options.html || `<p>${options.message}</p>`,
  };

  // Fallback simulator for easy local testing
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.log('====================================================');
    console.log('✉️  EMAIL SERVICE SIMULATION (SMTP Credentials Missing)');
    console.log(`TO:       ${options.email}`);
    console.log(`SUBJECT:  ${options.subject}`);
    console.log(`MESSAGE:  ${options.message}`);
    console.log('====================================================');
    return { messageId: 'simulated-id-' + Date.now() };
  }

  const info = await transporter.sendMail(message);
  console.log(`Email message sent: ${info.messageId}`);
  return info;
};

module.exports = sendEmail;
