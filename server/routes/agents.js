const express = require('express');
const router = express.Router();
const AgentModel = require('../models/Agents');
const RoleModel = require('../models/Roles');
const AgentRole = require('../models/AgentRole');
const OrderProduction = require('../models/OrderProduction');
const NfcTagModel = require('../models/NfcTags'); 



router.get('/agents/:id/roles', async (req, res) => {
  try {
    const agent = await AgentModel.findById(req.params.id).populate('roles');
    if (agent) {
      res.json(agent.roles); 
    } else {
      res.status(404).json({ error: 'Agent not found' });
    }
  } catch (error) {
    console.error('Error fetching roles:', error);
    res.status(500).json({ error: 'Failed to fetch roles' });
  }
});


router.post('/createOrderProduction', async (req, res) => {
  const { orderId, expectedFinishDate, products } = req.body;

  console.log('Order Production Data:', { orderId, expectedFinishDate, products });

  if (!orderId || !expectedFinishDate || !products || !products.length) {
    return res.status(400).json({ error: 'Invalid data. Order ID, expected finish date, and products are required.' });
  }

  for (const product of products) {
    if (!product.productId || !product.quantity || !product.roles) {
      return res.status(400).json({ error: 'Each product must include productId, quantity, and roles.' });
    }
  }

  try {
    for (const product of products) {
      const { selectedNfcTags } = product;

    
      const nfcTags = await NfcTagModel.find({ tag_id: { $in: selectedNfcTags }, state: 'inactive' });

      
      if (nfcTags.length !== selectedNfcTags.length) {
        return res.status(400).json({ error: 'Some NFC tags are invalid or already active.' });
      }

      await NfcTagModel.updateMany(
        { tag_id: { $in: selectedNfcTags } },
        { $set: { state: 'active' } }
      );
    }

    const orderProduction = new OrderProduction({
      orderId,
      expectedFinishDate,
      products
    });

 
    await orderProduction.save();

    res.json({ message: 'Order productions created successfully' });
  } catch (err) {
   
    console.error('Error creating order productions:', err);
    res.status(500).json({ error: 'Failed to create order productions', details: err.message });
  }
});





router.post('/createAgent', async (req, res) => {
  try {
    const { fullName, email, password, roles } = req.body;
    

    if (!Array.isArray(roles) || roles.length === 0) {
      return res.status(400).json({ error: 'Roles are required.' });
    }

    const agent = await AgentModel.create({ fullName, email, password, roles });
    await agent.save();

    res.status(201).json({ message: 'Agent saved successfully', agent_id: agent._id });
  } catch (err) {
    if (err.code === 11000) {
      res.status(400).json({ error: 'Email already exists' });
    } else {
      console.error('Error saving agent:', err);
      res.status(500).json({ error: 'Failed to save agent' });
    }
  }
});




router.get('/getAgentRoles/:agentId', async (req, res) => {
  const { agentId } = req.params;

  if (!agentId) {
    return res.status(400).send('Agent ID is required');
  }

  try {
    // Fetch the agent to get role IDs
    const agent = await AgentModel.findById(agentId);
    
    if (!agent) {
      return res.status(404).send('Agent not found');
    }

    // Retrieve roles based on the role IDs from the agent
    const roles = await RoleModel.find({ _id: { $in: agent.roles } });

    if (!roles.length) {
      return res.status(404).send('No roles found for this agent');
    }

    res.json(roles);
  } catch (error) {
    console.error('Error fetching roles:', error);
    res.status(500).send('Server Error');
  }
});


router.get('/getAgent/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const agent = await AgentModel.findById(id);

    if (!agent) {
      return res.status(404).json({ error: 'Agent not found' });
    }

    res.json(agent);
  } catch (error) {
    console.error('Error fetching agent:', error);
    res.status(500).json({ error: 'Failed to fetch agent' });
  }
});

router.put('/updateAgent/:id', async (req, res) => {
  const id = req.params.id;
  const { fullName, email, password, roles } = req.body;

  if (!id) {
    return res.status(400).json({ error: 'Agent ID is required' });
  }

  try {
    // Check if roles are provided and valid
    if (roles && roles.length > 0) {
      // Ensure all provided role IDs exist
      const validRoles = await RoleModel.find({ _id: { $in: roles } });
      if (validRoles.length !== roles.length) {
        return res.status(400).json({ error: 'One or more role IDs are invalid' });
      }
    }

    // Update the agent
    await AgentModel.findByIdAndUpdate(
      id,
      {
        fullName,
        email,
        password,
        ...(roles && { roles }), // Update roles if provided
      },
      { new: true } // Return the updated document
    );

    res.json({ message: 'Agent updated successfully' });
  } catch (err) {
    console.error('Failed to update agent:', err);
    res.status(500).json({ error: 'Failed to update agent', details: err });
  }
});



router.get('/getAgentsByRole/:roleId', async (req, res) => { 
  try {
    const roleId = req.params.roleId;
    console.log('Received roleId:', roleId); // Log received roleId
    if (!roleId) {
      return res.status(400).json({ error: 'Role ID is required' });
    }
    const agents = await AgentModel.find({ roles: roleId });
    res.json(agents);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});



router.post('/updateAgentRolesForProduct', async (req, res) => {
  const { productIds, newAgentRoles } = req.body;

  try {
    // Step 1: Retrieve the Role IDs associated with the provided list of productIds
    const productRoles = await ProductRole.find({ productId: { $in: productIds } });

    // Extract all roleIds associated with these productIds
    const roleIdsToDelete = productRoles.map(pr => pr.roleId);

    // Step 2: Delete the existing AgentRoles associated with the retrieved Role IDs
    await AgentRole.deleteMany({ roleId: { $in: roleIdsToDelete } });

    // Step 3: Add the new AgentRoles
    const savePromises = newAgentRoles.map(agentRole => {
      return agentRole.agentId.map(agentId => {
        const newAgentRole = new AgentRole({
          agentId,
          roleId: agentRole.roleId,
          productId: agentRole.productId, // Ensure the correct productId is associated with each role
        });
        return newAgentRole.save();
      });
    }).flat();

    await Promise.all(savePromises);

    res.json({ message: 'Agent roles updated successfully' });
  } catch (err) {
    console.error('Error updating agent roles:', err);
    res.status(500).json({ error: 'An error occurred while updating agent roles' });
  }
});

router.delete('/deleteAgent/:id',async  (req, res) => {
  const id = req.params.id;
    
  try {
    const agent = await AgentModel.findByIdAndDelete(id);
    if (!agent) {
      return res.status(404).json({ message: 'Agent not found' });
    }

    
    await  AgentRole.deleteMany({ agentId: id });

    res.json({ message: 'Delete successful' });
  } catch (err) {
    console.error('Error deleting product:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
});


router.get('/get-agents', async (req, res) => {
  try {
    const { pageQuery, limitQuery, searchTerm } = req.query;
    const page = parseInt(pageQuery, 10) || 1;
    const limit = parseInt(limitQuery, 10) || 10;
    const offset = (page - 1) * limit;

    const filter = {
      fullName: { $regex: new RegExp(searchTerm, 'i') },
      
    };

    const agents = await AgentModel.find(filter)
      .skip(offset)
      .limit(limit)
      .exec();

    const total = await AgentModel.countDocuments(filter);

    res.json({
      data: agents,
      total,
      page,
      limit,
    });
  } catch (error) {
    console.error('Failed to fetch agents:', error);
    res.status(500).json({ error: 'Failed to fetch agents' });
  }
});

module.exports = router;
