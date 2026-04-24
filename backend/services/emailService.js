const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail', // You can change this to any SMTP service
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendWarningEmail = async (studentEmail, studentName, percentage) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: studentEmail,
      subject: 'Warning: Low Attendance',
      html: `
        <h2>Attendance Warning</h2>
        <p>Dear ${studentName},</p>
        <p>This is a formal warning that your current attendance is <strong>${percentage}%</strong>, which is below the required 75% threshold.</p>
        <p>Please ensure you attend future classes regularly.</p>
        <p>Regards,<br/>Administration</p>
      `,
    };

    await transporter.sendMail(mailOptions);
    console.log(`Warning email sent to ${studentEmail}`);
  } catch (error) {
    console.error(`Error sending email to ${studentEmail}:`, error.message);
  }
};

module.exports = { sendWarningEmail };
