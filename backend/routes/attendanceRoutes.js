const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/attendanceController');
const authMiddleware = require('../middleware/authMiddleware');

router.use(authMiddleware);

router.post('/', attendanceController.markAttendance);
router.get('/date/:date', attendanceController.getAttendanceByDate);

module.exports = router;
