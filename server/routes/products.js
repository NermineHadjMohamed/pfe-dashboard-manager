const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const ProductModel = require('../models/Products');
const ParameterModel = require('../models/Parameters');
const OrderModel =require('../models/Orders');
const AgentModel =require('../models/Agents');
const RoleModel = require('../models/Roles');
const mongoose = require('mongoose');
const OrderProduction = require('../models/OrderProduction');


const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'public/Images');
  },
  filename: (req, file, cb) => {
    cb(null, file.fieldname + "_" + Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    if (file.fieldname === 'file' && (file.mimetype === "image/png" || file.mimetype === "image/jpeg" || file.mimetype === "image/jpg")) {
      cb(null, true);
    } else if (file.fieldname === 'document' && file.mimetype === "application/pdf") {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type'), false);
    }
  }
}).fields([
  { name: 'file', maxCount: 1 },
  { name: 'document', maxCount: 1 }
]);



router.get('/getRolesByProduct/:productId', async (req, res) => {
  const { productId } = req.params;
  try {
    const roles = await RoleModel.find({ productId });
    res.json(roles);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/createProduct', upload, async (req, res) => {
  try {
    const existingProduct = await ProductModel.findOne({ product_name: req.body.product_name });
    if (existingProduct) {
      return res.status(400).json({ error: 'Product name already exists' });
    }

   
    const img64 = fs.readFileSync(req.files.file[0].path, { encoding: "base64" });
    const document = fs.readFileSync(req.files.document[0].path, { encoding: "base64" });

    
    const params = JSON.parse(req.body.parameters);
    const roles = JSON.parse(req.body.roles);

    
    const parameterIds = [];

   
    for (const v of params) {
      const param = new ParameterModel({
        parameter_name: v.name,
        parameter_value: v.value,
      });
      await param.save();

      
      parameterIds.push(param._id);
    }

    const product = new ProductModel({
      product_name: req.body.product_name,
      description: req.body.description,
      product_price: req.body.product_price,
      image: img64, 
      document: document, 
      roles: roles, 
      parameters: parameterIds, 
    });

    await product.save();

    res.status(201).json({ product_id: product._id });
    console.log('Product and parameters created successfully');
  } catch (err) {
    console.error('Error saving product:', err);
    res.status(500).json({ error: 'Failed to save product' });
  }
});

router.get('/getProduct/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const product = await ProductModel.findById(id)
      .populate('parameters') 
      .populate('roles'); 

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json({
      product,
      productParam: product.parameters, 
      roles: product.roles 
    });
  } catch (error) {
    console.error('Error fetching product:', error);
    res.status(500).json({ error: 'Failed to fetch product' });
  }
});


router.get('/getImage', (req, res) => {
  ProductModel.find()
    .then(images => res.json(images))
    .catch(err => res.json(err));
});

router.put('/updateProduct/:id', upload , async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid product ID' });
    }

    const existingProduct = await ProductModel.findById(id);
    if (!existingProduct) {
      return res.status(404).json({ error: 'Product not found' });
    }

    
    const { product_name, description, product_price, role_ids, parameters, parametersToDelete } = req.body;

    
    const parsedRoles = JSON.parse(role_ids || '[]');
    const parsedParameters = JSON.parse(parameters || '[]');
    const parsedParametersToDelete = JSON.parse(parametersToDelete || '[]');

    
    if (!product_name || !description || !product_price) {
      return res.status(400).json({ error: 'Please fill in all required fields (product_name, description, product_price)' });
    }

    
    if (!parsedRoles || parsedRoles.length === 0) {
      return res.status(400).json({ error: 'At least one role is required' });
    }

    
    if (!parsedParameters || parsedParameters.length === 0) {
      return res.status(400).json({ error: 'At least one parameter is required' });
    }

    
    if (parsedParametersToDelete.length > 0) {
      existingProduct.parameters = existingProduct.parameters.filter(
        paramId => !parsedParametersToDelete.includes(paramId.toString())
      );
    }

    
    for (let param of parsedParameters) {
      if (param._id && mongoose.Types.ObjectId.isValid(param._id)) {
       
        const existingParam = await ParameterModel.findById(param._id);
        if (existingParam) {
          existingParam.parameter_name = param.parameter_name;
          existingParam.parameter_value = param.parameter_value;
          await existingParam.save();
        }
      } else {
        
        const newParameter = new ParameterModel({
          parameter_name: param.parameter_name,
          parameter_value: param.parameter_value,
        });
        const savedParameter = await newParameter.save();
        existingProduct.parameters.push(savedParameter._id);  
      }
    }

    
    existingProduct.roles = parsedRoles.map(roleId => new mongoose.Types.ObjectId(roleId));


    existingProduct.product_name = product_name;
    existingProduct.description = description;
    existingProduct.product_price = product_price;

   
    if (req.files && req.files.file) {
      const img64 = fs.readFileSync(req.files.file[0].path, { encoding: 'base64' });
      if (img64 !== existingProduct.image) {
        existingProduct.image = img64;
      }
    }

    
    if (req.files && req.files.document) {
      const document64 = fs.readFileSync(req.files.document[0].path, { encoding: 'base64' });
      if (document64 !== existingProduct.document) {
        existingProduct.document = document64;
      }
    }

    
    const updatedProduct = await existingProduct.save();
    res.status(200).json({ message: 'Product updated successfully', updatedProduct });
  } catch (error) {
    console.error('Error updating product:', error.message || error);
    res.status(500).json({ error: 'Error updating product', details: error.message });
  }
});














router.delete('/deleteProduct/:id', async (req, res) => {
  const id = req.params.id;

  try {
    // Find the product to get the list of parameter IDs
    const product = await ProductModel.findById(id).exec();
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Delete the product
    await ProductModel.findByIdAndDelete(id).exec();

    // Delete the associated parameters
    if (product.parameters && product.parameters.length > 0) {
      await ParameterModel.deleteMany({
        _id: { $in: product.parameters }
      }).exec();
    }

    res.json({ message: 'Delete successful' });
  } catch (err) {
    console.error('Error deleting product:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
});


router.post('/getProducts', async (req, res) => {
  const order_id = req.body.order_id;

  try {
    const { pageQuery, limitQuery, searchTerm } = req.query;
    const page = parseInt(pageQuery, 10) || 1; // Get the current page from the query
    const limit = parseInt(limitQuery, 10) || 10; // Get the limit from the query
    const offset = (page - 1) * limit; // Calculate the offset for pagination

    const order = await OrderModel.findOne({ _id: order_id }).populate({
      path: 'products.product',
      model: 'Product', // Ensure this matches your Product model name
      select: 'product_name description'
    });

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Filter products based on the search term
    const productsWithNames = order.products.map(product => ({
      _id: product.product._id,
      product_name: product.product.product_name,
      description: product.product.description,
      quantity: product.quantity
    }));

    // Filter products based on the search term if provided
    const filteredProducts = productsWithNames.filter(product =>
      product.product_name.match(new RegExp(searchTerm, 'i'))
    );

    // Get the total number of filtered products for pagination
    const total = filteredProducts.length;

    // Paginate the results
    const paginatedProducts = filteredProducts.slice(offset, offset + limit);

    res.json({
      data: paginatedProducts,
      total,
      page,
      limit,
    });
  } catch (err) {
    console.error('Error fetching products:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});



router.get('/get-products', async (req, res) => {
  try {
    const { pageQuery, limitQuery, searchTerm } = req.query;
    
    // Parse page and limit from the query, or set default values
    const page = parseInt(pageQuery, 10) || 1;
    const limit = parseInt(limitQuery, 10) || 10;
    const offset = (page - 1) * limit;

    // Create a filter based on the search term, if provided
    const filter = searchTerm
      ? {
          product_name: { $regex: new RegExp(searchTerm, 'i') },
        }
      : {};

    // Fetch the products with pagination and specified fields, excluding document and image fields
    const productspage = await ProductModel.find(filter, 'product_name description product_price parameters')
      .skip(offset)
      .limit(limit)
      .lean()  // Use lean() to get plain JavaScript objects instead of Mongoose documents
      .exec();

    // Extract parameter IDs from the fetched products
    const allParameterIds = productspage.flatMap((product) => product.parameters);
    const uniqueParameterIds = [...new Set(allParameterIds)]; // Get unique parameter IDs

    // Fetch the parameters for the fetched products
    const parameters = await ParameterModel.find({
      _id: { $in: uniqueParameterIds },
    }).lean();

    // Map parameters by their IDs for easy access
    const parametersById = parameters.reduce((acc, param) => {
      acc[param._id] = param;
      return acc;
    }, {});

    // Attach parameters to the corresponding products
    const products = productspage.map((product) => ({
      ...product,
      parameters: product.parameters.map(id => parametersById[id] || {}),
    }));

    // Get the total number of products that match the filter
    const total = await ProductModel.countDocuments(filter);

    // Return the fetched products and total count to the client
    res.json({
      products,
      total,
      page,
      limit,
    });
  } catch (error) {
    console.error('Failed to fetch products:', error);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

/*router.get('/getProductsByOrder', async (req, res) => {
  try {
    const { orderId } = req.query;
    
    // Ensure orderId is provided
    if (!orderId) {
      return res.status(400).json({ message: 'orderId is required' });
    }
    
    // Convert orderId to ObjectId
    const orderObjectId = new mongoose.Types.ObjectId(orderId);

    // Find OrderItems by orderId and get productIds and quantities
    const orderItems = await OrderModel.find(
      { orderId: orderObjectId },
      { productId: 1, quantity: 1 } // Include productId and quantity fields
    ).lean();

    if (orderItems.length === 0) {
      return res.status(404).json({ message: 'No order items found for the given orderId' });
    }

    // Extract productIds from the orderItems
    const productIds = orderItems.map(item => item.productId);

    // Find Products by productIds and get productId and product_name fields
    const products = await ProductModel.find(
      { _id: { $in: productIds } },
      { _id: 1, product_name: 1 } // Include _id (productId) and product_name fields
    ).lean();

    // Create a map of productId to productName for quick lookup
    const productMap = products.reduce((acc, product) => {
      acc[product._id] = product.product_name;
      return acc;
    }, {});

    // Combine order items with product names
    const result = orderItems.map(item => ({
      productId: item.productId,
      product_name: productMap[item.productId], // Use 'Unknown' if product name not found
      quantity: item.quantity
    }));

    // Return the combined data
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching products', error: error.message });
  }
});*/

router.get('/getAgentsByProduct', async (req, res) => {
  try {
    const { productId } = req.query;

    // Validate productId
    if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ message: 'Valid productId is required' });
    }

    const productObjectId = new mongoose.Types.ObjectId(productId);

    // Fetch the order production entry containing the productId
    const orderProduction = await OrderProduction.findOne({
      'products.productId': productObjectId
    }).lean();

    if (!orderProduction) {
      return res.status(404).json({ message: 'No order production found for the given productId' });
    }

    // Extract roles and agents from the fetched data
    const product = orderProduction.products.find(product => product.productId.equals(productObjectId));
    if (!product) {
      return res.status(404).json({ message: 'No product found for the given productId' });
    }

    const rolesData = product.roles;

    // Gather role details
    const roles = await RoleModel.find({ _id: { $in: rolesData.map(role => role.roleId) } }).lean();
    const rolesMap = roles.reduce((acc, role) => {
      acc[role._id] = role.role_name;
      return acc;
    }, {});

    // Gather agent details
    const agentIds = rolesData.flatMap(role => role.agents);
    const agents = await AgentModel.find({ _id: { $in: agentIds } }).lean();
    const agentsMap = agents.reduce((acc, agent) => {
      acc[agent._id] = agent.fullName;
      return acc;
    }, {});

    // Assemble the final grouped data
    const groupedData = rolesData.map(role => ({
      roleId: role.roleId,
      roleName: rolesMap[role.roleId] || 'Unknown', // Handle unknown roles
      agents: role.agents.map(agentId => ({
        agentId,
        agentName: agentsMap[agentId] || 'Unknown' // Handle unknown agents
      }))
    }));

    res.json(groupedData);
  } catch (error) {
    console.error('Error fetching agents and roles:', error); // Log error details
    res.status(500).json({ message: 'Error fetching agents and roles', error: error.message });
  }
});



router.get('/getAgentsByProduct', async (req, res) => {
  try {
    const { productId } = req.query;
    
    if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ message: 'Valid productId is required' });
    }
    
    const productObjectId = new mongoose.Types.ObjectId(productId);

    // Fetch the order production entry containing the productId
    const orderProduction = await OrderProduction.findOne({
      'products.productId': productObjectId
    }).populate({
      path: 'products.roles.roleId',
      populate: {
        path: 'agents',
        model: 'Agent'
      }
    }).lean();
    
    if (!orderProduction) {
      return res.status(404).json({ message: 'No order production found for the given productId' });
    }

    // Extract and format roles and agents
    const rolesData = orderProduction.products
      .filter(product => product.productId.equals(productObjectId))
      .flatMap(product => product.roles);

    const groupedData = rolesData.map(role => ({
      roleId: role.roleId._id,
      roleName: role.roleId.role_name, // Adjust if needed
      agents: role.agents.map(agent => ({
        agentId: agent._id,
        agentName: agent.fullName // Adjust if needed
      }))
    }));

    res.json(groupedData);
  } catch (error) {
    console.error('Error fetching agents and roles:', error); // Log error details
    res.status(500).json({ message: 'Error fetching agents and roles', error: error.message });
  }
});


module.exports = router;
