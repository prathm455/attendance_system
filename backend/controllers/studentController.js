const Student = require('../models/Student');
const Attendance = require('../models/Attendance');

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
    const existing = await Student.findOne({ where: { rollNo } });
    if (existing) {
      return res.status(400).json({ message: 'Student with this Roll No already exists' });
    }
    const student = await Student.create({ name, rollNo, email });
    res.status(201).json(student);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.updateStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, rollNo, email } = req.body;
    const student = await Student.findByPk(id);
    if (!student) return res.status(404).json({ message: 'Student not found' });
    
    await student.update({ name, rollNo, email });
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

// get attendance percentage for all students
exports.getStudentsWithAttendancePercentage = async (req, res) => {
  try {
    const students = await Student.findAll({
      include: [Attendance]
    });

    const studentsWithPercentage = students.map(student => {
      const totalDays = student.Attendances.length;
      const presentDays = student.Attendances.filter(a => a.status === 'Present').length;
      const percentage = totalDays > 0 ? ((presentDays / totalDays) * 100).toFixed(2) : 100;

      return {
        id: student.id,
        name: student.name,
        rollNo: student.rollNo,
        email: student.email,
        totalDays,
        presentDays,
        percentage: parseFloat(percentage),
      };
    });

    res.json(studentsWithPercentage);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
