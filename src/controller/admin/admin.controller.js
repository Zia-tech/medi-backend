const Doctor = require('../../model/doctor/doctor.model');

// ✅ Create Doctor
const createMedi = async (req, res) => {
    try {
        const { 
            name, email, password, phone, gender, dob, 
            specialization, yearOfExperience, license, 
            hospital, consultationFee, availability, address
        } = req.body;

        // Check if doctor exists
        const existingDoctor = await Doctor.findOne({ email });
        if (existingDoctor) {
            return res.status(400).json({
                success: false,
                message: 'Doctor already exists with this email'
            });
        }

        // Check if license exists
        const existingLicense = await Doctor.findOne({ license: license.toUpperCase() });
        if (existingLicense) {
            return res.status(400).json({
                success: false,
                message: 'Doctor already exists with this license number'
            });
        }

        const doctor = new Doctor({
            name,
            email,
            password,
            phone,
            gender,
            dob,
            specialization,
            yearOfExperience,
            license: license.toUpperCase(),
            hospital,
            consultationFee,
            availability,
            address: address || '',
            status: 'pending' // ✅ Default status is pending
        });

        await doctor.save();

        res.status(201).json({
            success: true,
            message: 'Doctor created successfully',
            data: doctor
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: 'Error creating doctor',
            error: error.message
        });
    }
};

// ✅ Get all doctors with status filter
const getAllMedi = async (req, res) => {
    try {
        const { status, specialization, hospital } = req.query;
        
        // Build filter object
        const filter = {};
        if (status) filter.status = status;
        if (specialization) filter.specialization = specialization;
        if (hospital) filter.hospital = new RegExp(hospital, 'i');

        const doctors = await Doctor.find(filter)
            .populate('role', 'name description')
            .populate('reviewedBy', 'name email')
            .sort({ createdAt: -1 });

        // Count by status
        const statusCounts = await Doctor.aggregate([
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 }
                }
            }
        ]);

        res.status(200).json({
            success: true,
            message: 'Doctors retrieved successfully',
            count: doctors.length,
            statusCounts: statusCounts,
            data: doctors
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: 'Error retrieving doctors',
            error: error.message
        });
    }
};

// ✅ Get doctor by ID
const getMediById = async (req, res) => {
    try {
        const doctor = await Doctor.findById(req.params.id)
            .populate('role', 'name description')
            .populate('reviewedBy', 'name email');

        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: 'Doctor not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Doctor retrieved successfully',
            data: doctor
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: 'Error retrieving doctor',
            error: error.message
        });
    }
};

// ✅ Update doctor
const updateMedi = async (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;

        // Remove fields that shouldn't be updated directly
        delete updates.password;
        delete updates._id;
        delete updates.createdAt;
        delete updates.updatedAt;

        const doctor = await Doctor.findByIdAndUpdate(
            id,
            updates,
            { new: true, runValidators: true }
        ).populate('role', 'name description');

        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: 'Doctor not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Doctor updated successfully',
            data: doctor
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: 'Error updating doctor',
            error: error.message
        });
    }
};

// ✅ Delete doctor
const deleteMedi = async (req, res) => {
    try {
        const doctor = await Doctor.findByIdAndDelete(req.params.id);

        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: 'Doctor not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Doctor deleted successfully',
            data: doctor
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: 'Error deleting doctor',
            error: error.message
        });
    }
};

// ==================== ✅ STATUS MANAGEMENT ====================

// ✅ Approve Doctor
const approveDoctor = async (req, res) => {
    try {
        const { id } = req.params;
        const { adminRemark } = req.body;

        const doctor = await Doctor.findByIdAndUpdate(
            id,
            {
                status: 'approved',
                adminRemark: adminRemark || 'Doctor approved successfully',
                reviewedBy: req.user ? req.user._id : null,
                reviewedAt: new Date(),
                isActive: true
            },
            { new: true }
        ).populate('role', 'name description')
          .populate('reviewedBy', 'name email');

        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: 'Doctor not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Doctor approved successfully',
            data: doctor
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: 'Error approving doctor',
            error: error.message
        });
    }
};

// ✅ Reject Doctor
const rejectDoctor = async (req, res) => {
    try {
        const { id } = req.params;
        const { adminRemark } = req.body;

        if (!adminRemark) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a reason for rejection'
            });
        }

        const doctor = await Doctor.findByIdAndUpdate(
            id,
            {
                status: 'rejected',
                adminRemark: adminRemark,
                reviewedBy: req.user ? req.user._id : null,
                reviewedAt: new Date(),
                isActive: false
            },
            { new: true }
        ).populate('role', 'name description')
          .populate('reviewedBy', 'name email');

        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: 'Doctor not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Doctor rejected successfully',
            data: doctor
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: 'Error rejecting doctor',
            error: error.message
        });
    }
};

// ✅ Get Pending Doctors
const getPendingDoctors = async (req, res) => {
    try {
        const doctors = await Doctor.find({ status: 'pending' })
            .populate('role', 'name description')
            .sort({ createdAt: 1 });

        res.status(200).json({
            success: true,
            message: 'Pending doctors retrieved successfully',
            count: doctors.length,
            data: doctors
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: 'Error retrieving pending doctors',
            error: error.message
        });
    }
};

// ✅ Get Approved Doctors
const getApprovedDoctors = async (req, res) => {
    try {
        const doctors = await Doctor.find({ status: 'approved' })
            .populate('role', 'name description')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            message: 'Approved doctors retrieved successfully',
            count: doctors.length,
            data: doctors
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: 'Error retrieving approved doctors',
            error: error.message
        });
    }
};

// ✅ Get Rejected Doctors
const getRejectedDoctors = async (req, res) => {
    try {
        const doctors = await Doctor.find({ status: 'rejected' })
            .populate('role', 'name description')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            message: 'Rejected doctors retrieved successfully',
            count: doctors.length,
            data: doctors
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: 'Error retrieving rejected doctors',
            error: error.message
        });
    }
};

// ✅ Get doctors by status (generic)
const getDoctorsByStatus = async (req, res) => {
    try {
        const { status } = req.params;
        
        // Validate status
        const validStatuses = ['pending', 'approved', 'rejected'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`
            });
        }

        const doctors = await Doctor.find({ status })
            .populate('role', 'name description')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            message: `Doctors with status "${status}" retrieved successfully`,
            count: doctors.length,
            data: doctors
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: 'Error retrieving doctors by status',
            error: error.message
        });
    }
};

// ✅ Bulk Approve Doctors
const bulkApproveDoctors = async (req, res) => {
    try {
        const { doctorIds, adminRemark } = req.body;

        if (!doctorIds || !Array.isArray(doctorIds) || doctorIds.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Please provide an array of doctor IDs'
            });
        }

        const result = await Doctor.updateMany(
            { _id: { $in: doctorIds } },
            {
                status: 'approved',
                adminRemark: adminRemark || 'Bulk approved',
                reviewedBy: req.user ? req.user._id : null,
                reviewedAt: new Date(),
                isActive: true
            }
        );

        res.status(200).json({
            success: true,
            message: `${result.modifiedCount} doctors approved successfully`,
            data: {
                matched: result.matchedCount,
                modified: result.modifiedCount
            }
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: 'Error bulk approving doctors',
            error: error.message
        });
    }
};

// ✅ Bulk Reject Doctors
const bulkRejectDoctors = async (req, res) => {
    try {
        const { doctorIds, adminRemark } = req.body;

        if (!doctorIds || !Array.isArray(doctorIds) || doctorIds.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Please provide an array of doctor IDs'
            });
        }

        if (!adminRemark) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a reason for rejection'
            });
        }

        const result = await Doctor.updateMany(
            { _id: { $in: doctorIds } },
            {
                status: 'rejected',
                adminRemark: adminRemark,
                reviewedBy: req.user ? req.user._id : null,
                reviewedAt: new Date(),
                isActive: false
            }
        );

        res.status(200).json({
            success: true,
            message: `${result.modifiedCount} doctors rejected successfully`,
            data: {
                matched: result.matchedCount,
                modified: result.modifiedCount
            }
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: 'Error bulk rejecting doctors',
            error: error.message
        });
    }
};

// ✅ Get Status Statistics
const getStatusStatistics = async (req, res) => {
    try {
        const stats = await Doctor.aggregate([
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 }
                }
            },
            {
                $project: {
                    status: '$_id',
                    count: 1,
                    _id: 0
                }
            }
        ]);

        // Get total count
        const total = await Doctor.countDocuments();

        res.status(200).json({
            success: true,
            message: 'Status statistics retrieved successfully',
            data: {
                total,
                breakdown: stats
            }
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: 'Error retrieving status statistics',
            error: error.message
        });
    }
};

module.exports = {
    createMedi,
    getAllMedi,
    getMediById,
    updateMedi,
    deleteMedi,
    // ✅ Status management functions
    approveDoctor,
    rejectDoctor,
    getPendingDoctors,
    getApprovedDoctors,
    getRejectedDoctors,
    getDoctorsByStatus,
    bulkApproveDoctors,
    bulkRejectDoctors,
    getStatusStatistics
};