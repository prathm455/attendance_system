const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');
const Student = require('./Student');

const Attendance = sequelize.define('Attendance', {
  date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM('Present', 'Absent'),
    allowNull: false,
  },
});

// Relationships
Student.hasMany(Attendance, { onDelete: 'CASCADE' });
Attendance.belongsTo(Student);

module.exports = Attendance;
