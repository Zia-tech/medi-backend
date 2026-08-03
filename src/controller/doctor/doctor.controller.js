const jwt = require('jsonwebtoken');
const Doctor = require('../../model/doctor/doctor.model');
const Role = require('../../model/roleModel');

const generateToken = (doctor) => {
    return jwt.sign(
        { 
            id: doctor._id, 
            email: doctor.email,
            role: doctor.role 
        }, 
        process.env.JWT_SECRET, 
        {
            expiresIn: process.env.JWT_EXPIRE || "2h",
        }
    );
};

const registerDoctor = async (req, res) => {
    console.log(" Registering Doctor...");
    console.log("Body:", req.body);

    try {
        const { 
            name, 
            email, 
            phone, 
            gender, 
            dob, 
            specialization,
            yearOfExperience,
            license, 
            hospital, 
            consultationFee,
            availability,
            address,
            password,
            photo,
            roleName 
        } = req.body;

        // ✅ Validate required fields
        if (!name || !email || !phone || !gender || !dob || 
            !specialization || !yearOfExperience || !license || 
            !hospital || !consultationFee || !availability || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required fields: name, email, phone, gender, dob, specialization, yearOfExperience, license, hospital, consultationFee, availability, password'
            });
        }

        // ✅ Check if doctor exists
        const existingDoctor = await Doctor.findOne({ email });
        if (existingDoctor) {
            return res.status(400).json({
                success: false,
                message: 'Doctor already exists with this email'
            });
        }

        // ✅ Check if license exists
        const existingLicense = await Doctor.findOne({ license: license.toUpperCase() });
        if (existingLicense) {
            return res.status(400).json({
                success: false,
                message: 'Doctor already exists with this license number'
            });
        }

        // ✅ Find role
        let role;
        if (roleName) {
            role = await Role.findOne({ name: roleName });
            if (!role) {
                return res.status(400).json({
                    success: false,
                    message: `Invalid role name: ${roleName}. Allowed: Admin, Doctor, user`
                });
            }
        } else {
            role = await Role.findOne({ name: "Doctor" });
            if (!role) {
                return res.status(500).json({
                    success: false,
                    message: 'Default role "Doctor" not found. Please create roles first.'
                });
            }
        }

        // ✅ Create doctor
        const doctor = new Doctor({
            name,
            email,
            password,  // Will be hashed by pre-save hook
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
            photo: photo || null,
            role: role._id
        });

        // ✅ Save doctor (this triggers pre-save hook)
        await doctor.save();

        // ✅ Generate token
        const token = generateToken(doctor);

        // ✅ Prepare response
        const doctorData = {
            id: doctor._id,
            name: doctor.name,
            email: doctor.email,
            phone: doctor.phone,
            gender: doctor.gender,
            dob: doctor.dob,
            specialization: doctor.specialization,
            yearOfExperience: doctor.yearOfExperience,
            license: doctor.license,
            hospital: doctor.hospital,
            consultationFee: doctor.consultationFee,
            availability: doctor.availability,
            address: doctor.address,
            photo: doctor.photo,
            role: role.name,
            createdAt: doctor.createdAt
        };

        res.status(201).json({
            success: true,
            message: 'Doctor registered successfully',
            token,
            data: doctorData
        });

    } catch (error) {
        console.error(" Registration Error:", error);
        res.status(500).json({
            success: false,
            message: 'Error registering doctor',
            error: error.message
        });
    }
};

const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please provide email and password'
            });
        }

        // ✅ Find doctor with password field
        const doctor = await Doctor.findOne({ email })
            .select('+password')
            .populate('role', 'name description');

        if (!doctor) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        // ✅ Check if doctor is active
        if (!doctor.isActive) {
            return res.status(403).json({
                success: false,
                message: 'Account is deactivated. Please contact admin.'
            });
        }

        // ✅ Compare password
        const isMatch = await doctor.comparePassword(password);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        // ✅ Generate token
        const token = generateToken(doctor);

        res.status(200).json({
            success: true,
            message: 'Doctor logged in successfully',
            token,
            data: {
                id: doctor._id,
                name: doctor.name,
                email: doctor.email,
                phone: doctor.phone,
                gender: doctor.gender,
                specialization: doctor.specialization,
                hospital: doctor.hospital,
                consultationFee: doctor.consultationFee,
                availability: doctor.availability,
                role: doctor.role,
                isActive: doctor.isActive
            }
        });

    } catch (error) {
        console.error(" Login Error:", error);
        res.status(500).json({
            success: false,
            message: 'Error logging in doctor',
            error: error.message
        });
    }
};

module.exports = {
    registerDoctor,
    login
};