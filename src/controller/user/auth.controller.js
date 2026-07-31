const jwt= require('jsonwebtoken');
const User= require('../../model/user/user.model');

const generateToken = (user) => {
    return jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
       expiresIn: process.env.JWT_EXPIRE ||"2h",
    });
};

const registerUser = async (req, res) => {
      console.log("Body:", req.body);
    console.log("Headers:", req.headers);

    try {
        const {name,gender,dob,phone, email, password, photo } = req.body || {};
        if (!name ||  !gender||  !dob||  !phone|| !email || !password) {
            return res.status(400).json({ success: false, message: 'Please provide name,gender,dob,phone, email, password,and photo' });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ success: false, message: 'User already exists' });
        }

        const user = await User.create({ name,gender,dob,phone, email, password,photo });
        const token = generateToken(user);

        res.status(201).json({
            success: true,
            message: 'User registered successfully',
            token,
            data: {
                id: user._id,
                name: user.name,
                gender: user.gender,
                dob: user.dob,
                phone: user.phone,
                email: user.email,
                password: user.password,
                photo: user.photo
            }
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
            return res.status(400).json({ success: false, message: 'Please provide email and password' });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ success: false, message: 'Invalid email or password' });
        }

        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(400).json({ success: false, message: 'Invalid email or password' });
        }

        const token = generateToken(user);
        res.status(200).json({
            success: true,
            message: 'User logged in successfully',
            token,
            data: {
                id: user._id,
                name: user.name,
                email: user.email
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



        