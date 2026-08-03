const jwt = require('jsonwebtoken');
const User = require('../../model/user/user.model');
const Role = require('../../model/roleModel');

const generateToken = (user) => {
    return jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRE || "2h",
    });
};

const registerUser = async (req, res) => {
    console.log("Body:", req.body);
    console.log("Headers:", req.headers);

    try {
        const { name, gender, dob, phone, email, password, photo, roleName } = req.body || {};
        
        // ✅ roleName is now OPTIONAL - remove it from required fields
        if (!name || !gender || !dob || !phone || !email || !password) {
            return res.status(400).json({ 
                success: false, 
                message: 'Please provide all required fields: name, gender, dob, phone, email, password' 
            });
        }

        // Check if user exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ 
                success: false, 
                message: 'User already exists' 
            });
        }

        // Find role - default to "user" if not specified
        let role;
        if (roleName) {
            // If roleName is provided, find that role
            role = await Role.findOne({ name: roleName });
            if (!role) {
                return res.status(400).json({ 
                    success: false, 
                    message: 'Invalid role name. Allowed roles: Admin, Doctor, user' 
                });
            }
        } else {
            // ✅ Default role is "user"
            role = await Role.findOne({ name: "user" });
            if (!role) {
                return res.status(400).json({ 
                    success: false, 
                    message: 'Default role "user" not found. Please create roles first.' 
                });
            }
        }

        // Create user with role ID
        const user = await User.create({ 
            name, 
            gender, 
            dob, 
            phone, 
            email, 
            password, 
            photo: photo || null,
            role: role._id 
        });

        const token = generateToken(user);

        // Remove password from response
        const userData = {
            id: user._id,
            name: user.name,
            gender: user.gender,
            dob: user.dob,
            phone: user.phone,
            email: user.email,
            photo: user.photo,
            role: role.name // Send role name
        };

        res.status(201).json({
            success: true,
            message: 'User registered successfully',
            token,
            data: userData
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error registering user',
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

        // Populate role when logging in
        const user = await User.findOne({ email }).populate('role', 'name description');
        
        if (!user) {
            return res.status(400).json({ 
                success: false, 
                message: 'Invalid email or password' 
            });
        }

        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(400).json({ 
                success: false, 
                message: 'Invalid email or password' 
            });
        }

        const token = generateToken(user);
        
        res.status(200).json({
            success: true,
            message: 'User logged in successfully',
            token,
            data: {
                id: user._id,
                name: user.name,
                email: user.email,
                gender: user.gender,
                phone: user.phone,
                photo: user.photo,
                role: user.role // Includes role details
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error logging in user',
            error: error.message
        });
    }
};

module.exports = {
    registerUser,
    login,
};