const express = require('express');
const {
  getMedicines,
  createMedicine,
  updateMedicine,
  deleteMedicine,
} = require('../controllers/medicineController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticateToken, getMedicines);
router.post('/', authenticateToken, requireAdmin, createMedicine);
router.put('/:id', authenticateToken, requireAdmin, updateMedicine);
router.delete('/:id', authenticateToken, requireAdmin, deleteMedicine);

module.exports = router;
