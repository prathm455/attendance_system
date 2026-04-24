const cron = require('node-cron');
const Student = require('../models/Student');
const Attendance = require('../models/Attendance');
const { sendWarningEmail } = require('./emailService');

const startCronJobs = () => {
  // Run daily at 5 PM (17:00)
  cron.schedule('0 17 * * *', async () => {
    console.log('Running daily attendance check...');
    try {
      const students = await Student.findAll({
        include: [Attendance]
      });

      for (const student of students) {
        const totalDays = student.Attendances.length;
        if (totalDays === 0) continue;

        const presentDays = student.Attendances.filter(a => a.status === 'Present').length;
        const percentage = (presentDays / totalDays) * 100;

        if (percentage < 75) {
          await sendWarningEmail(student.email, student.name, percentage.toFixed(2));
        }
      }
    } catch (error) {
      console.error('Error in cron job:', error.message);
    }
  });
};

module.exports = startCronJobs;
