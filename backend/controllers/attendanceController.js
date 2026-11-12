const Attendance = require('../models/Attendance');
const Student = require('../models/Student');

exports.markAttendance = async (req, res) => {
  try {
    const { date, records } = req.body; // records is an array of { studentId, status }

    // --- Input validation ---
    if (!date) {
      return res.status(400).json({ message: 'Date is required' });
    }
    if (!records || !Array.isArray(records) || records.length === 0) {
      return res.status(400).json({ message: 'No attendance records provided' });
    }

    // Check if attendance already marked for this date
    const existing = await Attendance.findOne({ where: { date } });
    if (existing) {
      // Upsert for each record
      for (const record of records) {
        const [att, created] = await Attendance.findOrCreate({
          where: { date, StudentId: record.studentId },
          defaults: { status: record.status }
        });
        if (!created) {
          await att.update({ status: record.status });
        }
      }
      return res.json({ message: 'Attendance updated successfully' });
    }

    const attendanceData = records.map(record => ({
      date,
      status: record.status,
      StudentId: record.studentId
    }));

    await Attendance.bulkCreate(attendanceData);
    res.status(201).json({ message: 'Attendance marked successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getAttendanceByDate = async (req, res) => {
  try {
    const { date } = req.params;
    const records = await Attendance.findAll({
      where: { date },
      include: [Student]
    });
    res.json(records);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
