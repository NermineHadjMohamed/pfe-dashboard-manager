const express = require('express');
const router = express.Router();
const RoleModel = require('../models/Roles');
const ProductModel = require('../models/Products');
router.get('/getRole/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const role = await RoleModel.findById(id);

    if (!role) {
      return res.status(404).json({ error: 'Role not found' });
    }

    res.json(role);
  } catch (error) {
    console.error('Error fetching role:', error);
    res.status(500).json({ error: 'Failed to fetch role' });
  }
});

router.get('/getAllRoles', (req, res) => {
  RoleModel.find()
    .then(roles => res.json(roles))
    .catch(err => res.json(err));
});

router.post("/createRole", async (req, res) => {
  try {
    const existingRole = await RoleModel.findOne({ role_name: req.body.role_name });
    
    if (existingRole) {
      return res.status(400).json({ error: 'Role name already exists' });
    }

    await RoleModel.create(req.body);
    return res.status(201).json({ message: 'Role saved successfully' });
  } catch (err) {
    console.error('Error saving role:', err);
    return res.status(500).json({ error: 'Failed to save role' });
  }
});


router.put('/updateRole/:id', (req, res) => {
  const id = req.params.id;
  RoleModel.findByIdAndUpdate({_id: id},{
    role_name: req.body.role_name, 
    description: req.body.description,
  })
  .then(() => res.json({'message': 'Role Updated successfully'}))
  .catch(err => res.json(err));
});

router.delete('/deleteRole/:id', (req, res) => {
  const id = req.params.id;
  RoleModel.findByIdAndDelete({_id: id})
    .then(() => res.json({'message': 'Delete successful'}))
    .catch(err => res.json(err));
});

router.post('/updateRole', async (req, res) => {
  const { role_id, role_name } = req.body;

  if (!role_id || !role_name) {
    return res.status(400).json({ error: "Role ID and new role name are required." });
  }

  try {
    const role = await RoleModel.findById(role_id);
    if (!role) {
      return res.status(404).json({ error: "Role not found." });
    }

    role.role_name = role_name;
    await role.save();

    return res.status(200).json({ message: "Role updated successfully." });
  } catch (error) {
    console.error('Error updating role:', error);
    return res.status(500).json({ error: "An error occurred while updating the role." });
  }
});

router.post("/createRoleProduct", async (req, res) => {
  const { product_id, role_ids } = req.body;

  if (!role_ids || !Array.isArray(role_ids) || role_ids.length === 0) {
    return res.status(400).json({ error: "Role IDs must be a non-empty array." });
  }

  if (!product_id) {
    return res.status(400).json({ error: "Product ID is required." });
  }

  try {
    for (const role_id of role_ids) {
      const existingRole = await ProductRole.findOne({ productId: product_id, roleId: role_id });
      if (existingRole) {
        return res.status(400).json({ error: `Role ID "${role_id}" already exists for this product.` });
      }

      const productRole = new ProductRole({
        productId: product_id,
        roleId: role_id,
      });

      await productRole.save();
    }

    return res.status(201).json({ message: "Product roles assigned successfully." });
  } catch (error) {
    console.error('Error assigning roles to product:', error);
    return res.status(500).json({ error: "An error occurred while assigning roles to the product." });
  }
});

router.put('/updateProductRoles/:id', (req, res) => {
  const product_id = req.params.id;
  const { role_ids } = req.body;

  ProductRole.deleteMany({ productId: product_id })
    .then(() => {
      const roleAssignments = role_ids.map(role_id => ({
        productId: product_id,
        roleId: role_id,
      }));
      return ProductRole.insertMany(roleAssignments);
    })
    .then(() => res.json({ message: 'Roles updated successfully!' }))
    .catch(err => res.status(500).json(err));
});
router.post('/getRoles', async (req, res) => {
  const { product_id } = req.body;

  try {
    const product = await ProductModel.findById(product_id).populate('roles');
    if (product) {
      // Extract role data
      const roles = product.roles.map(role => ({
        roleId: role._id,
        roleName: role.role_name,
      }));
      res.status(200).json(roles);
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    console.error('Error fetching roles:', error);
    res.status(500).json({ message: 'Server error' });
  }
});



router.get('/get-allroles', async (req, res) => {
  try {
    const { pageQuery, limitQuery, searchTerm } = req.query;
    const page = parseInt(pageQuery, 10) || 1;
    const limit = parseInt(limitQuery, 10) || 10;
    const offset = (page - 1) * limit;

    const filter = {
      role_name: { $regex: new RegExp(searchTerm, 'i') },
    };

    const roles = await RoleModel.find(filter)
      .skip(offset)
      .limit(limit)
      .exec();

    const total = await RoleModel.countDocuments(filter);

    res.json({
      data: roles,
      total,
      page,
      limit,
    });
  } catch (error) {
    console.error('Failed to fetch roles:', error);
    res.status(500).json({ error: 'Failed to fetch roles' });
  }
});

module.exports = router;
