const Medi= require('../model/user.model');

const createMedi = async (req, res) => {
    try {
        const medi = new Medi(req.body);
        await medi.save();
        res.status(201).json({
            success: true,
            message: 'medi created successfully',
            data: medi,
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: 'Error creating medi',
            data: error,
        });
    }
};

const getAllMedi = async (req, res) => {
    try {
        const medi = await Medi.find();
        res.status(200).json({
            success: true,
            message: 'Medi retrieved successfully',
            data: medi,
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: 'Error retrieving medi',
            data: error,
        });
    }
};

  const getMediById= async (req,res) => {
    try{
        const medi= await Medi.findById(req.params.id);

    
    if (!medi) {
        return res.status(404).json({
            success:false,
            message:'medi not found',
        })
    }
    res.status(200).json({
        sucess:true,
        message:'medi retrieved successfully',
        data:medi,
    });

    
  } catch (error) {
    res.status(400).json({
        success: false,
        message: 'error retrieving medi',
        data: error
    })
  };
  }
const updateMedi = async (req, res) => {
    try {
        const medi = await Medi.findByIdAndUpdate(req.params.id ,req.body, {new: true});
        if (!medi) {
            return res.status(404).json({
                success: false,
                message: 'Medi not found',
            });
        }
        res.status(200).json({
            success: true,
            message: 'Medi updated successfully',
            data: medi,
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: 'Error updating medi',
            data: error,
        });
    }
};
const deleteMedi = async (req, res) => {
    try {
        const medi = await Medi.findByIdAndDelete(req.params.id);
        if (!medi) {
            return res.status(404).json({
                success: false,
                message: 'Medi not found',
            });
        }
        res.status(200).json({
            success: true,
            message: 'Medi deleted successfully',
            data: medi,
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: 'Error deleting medi',
            data: error,
        });
    }
};
module.exports = {
    createMedi,
    getAllMedi,
    getMediById,
    updateMedi,
    deleteMedi,
};
