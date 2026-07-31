const Role = require("../model/roleModel");

// @desc    Create a new role
// @route   POST /api/roles
exports.createRole = async (req, res) => {
  try {
    const { name, description } = req.body;

    // Validation
    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Role name is required"
      });
    }

    if (!["Admin", "Doctor", "user"].includes(name)) {
      return res.status(400).json({
        success: false,
        message: "Role name must be one of: Admin, Doctor, user"
      });
    }

    // Check if role already exists
    const existingRole = await Role.findOne({ name });
    if (existingRole) {
      return res.status(400).json({
        success: false,
        message: "Role with this name already exists"
      });
    }

    const role = await Role.create({
      name,
      description: description || ""
    });

    res.status(201).json({
      success: true,
      data: role
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get all roles
// @route   GET /api/roles
exports.getAllRoles = async (req, res) => {
  try {
    const roles = await Role.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: roles.length,
      data: roles
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get single role by ID
// @route   GET /api/roles/:id
exports.getRoleById = async (req, res) => {
  try {
    const role = await Role.findById(req.params.id);

    if (!role) {
      return res.status(404).json({
        success: false,
        message: "Role not found"
      });
    }

    res.status(200).json({
      success: true,
      data: role
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update a role
// @route   PUT /api/roles/:id
exports.updateRole = async (req, res) => {
  try {
    const { name, description } = req.body;

    // Check if role exists
    let role = await Role.findById(req.params.id);
    if (!role) {
      return res.status(404).json({
        success: false,
        message: "Role not found"
      });
    }

    // Validation
    if (name && !["Admin", "Doctor", "user"].includes(name)) {
      return res.status(400).json({
        success: false,
        message: "Role name must be one of: Admin, Doctor, user"
      });
    }

    // Check if new name conflicts with existing role
    if (name && name !== role.name) {
      const existingRole = await Role.findOne({ name });
      if (existingRole) {
        return res.status(400).json({
          success: false,
          message: "Role with this name already exists"
        });
      }
    }

    // Update role
    role = await Role.findByIdAndUpdate(
      req.params.id,
      { 
        name: name || role.name, 
        description: description !== undefined ? description : role.description 
      },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      data: role
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Delete a role
// @route   DELETE /api/roles/:id
exports.deleteRole = async (req, res) => {
  try {
    const role = await Role.findById(req.params.id);

    if (!role) {
      return res.status(404).json({
        success: false,
        message: "Role not found"
      });
    }

    // Prevent deletion of system roles
    if (["Admin", "Doctor", "user"].includes(role.name)) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete the "${role.name}" role as it's a system role`
      });
    }

    await role.deleteOne();

    res.status(200).json({
      success: true,
      message: "Role deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get role by name
// @route   GET /api/roles/name/:name
exports.getRoleByName = async (req, res) => {
  try {
    const role = await Role.findOne({ name: req.params.name });

    if (!role) {
      return res.status(404).json({
        success: false,
        message: "Role not found"
      });
    }

    res.status(200).json({
      success: true,
      data: role
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};