const express = require("express");
const router = express.Router();
const {
  createRole,
  getAllRoles,
  getRoleById,
  updateRole,
  deleteRole,
  getRoleByName
} = require("../controller/roleController");

// Create a new role
router.post("/", createRole);

// Get all roles
router.get("/", getAllRoles);

// Get role by ID
router.get("/:id", getRoleById);

// Update role by ID
router.put("/:id", updateRole);

// Delete role by ID
router.delete("/:id", deleteRole);

// Get role by name
router.get("/name/:name", getRoleByName);

module.exports = router;