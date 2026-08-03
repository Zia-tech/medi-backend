const express = require('express');
const router = express.Router();
const {
    createMedi,
    getAllMedi,
    getMediById,
    updateMedi,
    deleteMedi,
    approveDoctor,
    rejectDoctor,
    getPendingDoctors,
    getApprovedDoctors,
    getRejectedDoctors,
    getDoctorsByStatus,
    bulkApproveDoctors,
    bulkRejectDoctors,
    getStatusStatistics
} = require('../controller/admin/admin.controller');

// ==================== STATIC ROUTES (No :id) ====================
// ✅ These must come FIRST
router.post('/doctors', createMedi);
router.get('/doctors', getAllMedi);
router.get('/doctors/pending', getPendingDoctors);
router.get('/doctors/approved', getApprovedDoctors);
router.get('/doctors/rejected', getRejectedDoctors);
router.get('/doctors/status/:status', getDoctorsByStatus);
router.post('/doctors/bulk-approve', bulkApproveDoctors);
router.post('/doctors/bulk-reject', bulkRejectDoctors);

// ==================== DYNAMIC ROUTES (With :id) ====================
// ✅ These must come AFTER static routes
router.get('/doctors/:id', getMediById);
router.put('/doctors/:id', updateMedi);
router.delete('/doctors/:id', deleteMedi);
router.put('/doctors/:id/approve', approveDoctor);
router.put('/doctors/:id/reject', rejectDoctor);

// ==================== STATISTICS ====================
router.get('/status-statistics', getStatusStatistics);

module.exports = router;