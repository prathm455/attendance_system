const Student = require('../models/Student');
const Attendance = require('../models/Attendance');
const { Op } = require('sequelize');

exports.getStudents = async (req, res) => {
  try {
    const students = await Student.findAll();
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.createStudent = async (req, res) => {
  try {
    const { name, rollNo, email } = req.body;

    // --- Input validation ---
    if (!name || !name.trim())   return res.status(400).json({ message: 'Name is required' });
    if (!rollNo || !rollNo.trim()) return res.status(400).json({ message: 'Roll number is required' });
    if (!email || !email.trim()) return res.status(400).json({ message: 'Email is required' });

    // Check duplicate roll number
    const existing = await Student.findOne({ where: { rollNo: rollNo.trim() } });
    if (existing) {
      return res.status(400).json({ message: 'A student with this Roll No already exists' });
    }

    const student = await Student.create({
      name: name.trim(),
      rollNo: rollNo.trim(),
      email: email.trim(),
    });
    res.status(201).json(student);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.updateStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, rollNo, email } = req.body;

    // --- Input validation ---
    if (!name || !name.trim())   return res.status(400).json({ message: 'Name is required' });
    if (!rollNo || !rollNo.trim()) return res.status(400).json({ message: 'Roll number is required' });
    if (!email || !email.trim()) return res.status(400).json({ message: 'Email is required' });

    const student = await Student.findByPk(id);
    if (!student) return res.status(404).json({ message: 'Student not found' });

    // Check if the new rollNo belongs to a DIFFERENT student (conflict check)
    const conflict = await Student.findOne({
      where: { rollNo: rollNo.trim(), id: { [Op.ne]: id } },
    });
    if (conflict) {
      return res.status(400).json({ message: 'Another student already has this Roll No' });
    }

    await student.update({ name: name.trim(), rollNo: rollNo.trim(), email: email.trim() });
    res.json(student);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.deleteStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const student = await Student.findByPk(id);
    if (!student) return res.status(404).json({ message: 'Student not found' });

    await student.destroy();
    res.json({ message: 'Student deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get all students with their attendance percentage
exports.getStudentsWithAttendancePercentage = async (req, res) => {
  try {
    const students = await Student.findAll({
      include: [Attendance],
    });

    const studentsWithPercentage = students.map(student => {
      const totalDays = student.Attendances.length;
      const presentDays = student.Attendances.filter(a => a.status === 'Present').length;

      // Return null when no records exist — lets the frontend show "No records" instead of a fake 100%
      const percentage = totalDays > 0
        ? parseFloat(((presentDays / totalDays) * 100).toFixed(2))
        : null;

      return {
        id: student.id,
        name: student.name,
        rollNo: student.rollNo,
        email: student.email,
        totalDays,
        presentDays,
        percentage,
      };
    });

    res.json(studentsWithPercentage);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
