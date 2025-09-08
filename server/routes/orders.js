const express = require('express');
const router = express.Router();
const OrderModel = require('../models/Orders');
const UserModel= require('../models/user');
const mongoose = require('mongoose');
const ProductModel = require('../models/Products');



router.get('/getProductsByOrder', async (req, res) => {
  try {
    const { orderId } = req.query;

    
    if (!orderId) {
      return res.status(400).json({ message: 'orderId is required' });
    }

    
    const orderObjectId = new mongoose.Types.ObjectId(orderId);

    
    const order = await OrderModel.findById(orderObjectId).select('products').lean();

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    const products = order.products;

    const productIds = products.map(item => item.product);

    const productDetails = await ProductModel.find(
      { _id: { $in: productIds } },
      { _id: 1, product_name: 1 } 
    ).lean();

    const productMap = productDetails.reduce((acc, product) => {
      acc[product._id] = product.product_name;
      return acc;
    }, {});

    const result = products.map(item => ({
      productId: item.product,
      product_name: productMap[item.product] || 'Unknown', 
      quantity: item.quantity
    }));
    
    res.json(result);
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ message: 'Error fetching products', error: error.message });
  }
});




router.get('/getClientByOrderId/:orderId', async (req, res) => {
  try {
    const order = await OrderModel.findById(req.params.orderId);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    const user = await UserModel.findById(order.userId);
    if (!user) {
      return res.status(404).json({ message: 'Client not found' });
    }

    res.json(user);
  } catch (error) {
    console.error('Error fetching client data:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
});


router.get('/getOrders', (req, res) => {
  OrderModel.find()
    .then(orders => res.json(orders))
    .catch(err => res.json(err));
});

router.get('/getAcceptedOrders', (req, res) => {
  OrderModel.find({ orderStatus: 'accepted' })
    .then(acceptedOrders => res.json(acceptedOrders))
    .catch(err => res.json(err));
});

/*router.get('/getCreatedOrders', (req, res) => {
  OrderModel.find({ status: 'created' })
    .then(createdOrders => res.json(createdOrders))
    .catch(err => res.json(err));
});*/

router.get('/getOrdersByOrderId/:orderId', async (req, res) => {
  try {
    const { orderId } = req.params;
    const order = await OrderModel.findById(orderId).populate('clientId');
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const client = await ClientModel.findById(order.clientId);
    if (!client) {
      return res.status(404).json({ error: 'Client not found' });
    }

    res.json(client);
  } catch (error) {
    console.error('Failed to fetch client by order ID:', error);
    res.status(500).json({ error: 'Failed to fetch client by order ID' });
  }
});

router.get('/getOrder/:id', async (req, res) => {
  const { id } = req.params; // Extract the order ID from URL parameters
  try {
    const order = await OrderModel.findById(id); // Fetch the order from the database
    
    if (!order) {
      return res.status(404).json({ error: 'Order not found' }); // Handle case where order is not found
    }

    res.json(order); // Return the order data as JSON
  } catch (error) {
    console.error('Error fetching order:', error); // Log any errors
    res.status(500).json({ error: 'Failed to fetch order' }); // Respond with error status and message
  }
});


router.put('/updateOrder/:orderId', async (req, res) => {
  try {
    const { orderId } = req.params;
    const updateData = req.body;

    if (!orderId) {
      return res.status(400).json({ message: 'orderId is required' });
    }

    const orderObjectId = new mongoose.Types.ObjectId(orderId);

    const updatedOrder = await OrderModel.findByIdAndUpdate(orderObjectId, updateData, { new: true });

    if (!updatedOrder) {
      return res.status(404).json({ message: 'Order not found' });
    }

    res.json(updatedOrder);
  } catch (error) {
    res.status(500).json({ message: 'Error updating order', error: error.message });
  }
});

router.put('/setOrderPending/:orderId', (req, res) => {
  const { orderId } = req.params;

  OrderModel.findByIdAndUpdate(orderId, { orderStatus: 'productionPending' }, { new: true })
    .then(updatedOrder => {
      if (!updatedOrder) {
        return res.status(404).json({ message: 'Order not found' });
      }
      res.json(updatedOrder);
    })
    .catch(err => res.status(500).json(err));
});



router.put('/setOrderAccepted/:orderId', async (req, res) => {
  const { orderId } = req.params;

  try {
    const updatedOrder = await OrderModel.findByIdAndUpdate(orderId, { orderStatus: 'accepted' }, { new: true });

    if (!updatedOrder) {
      return res.status(404).json({ message: 'Order not found' });
    }

    res.json(updatedOrder);
  } catch (err) {
    console.error('Error updating order:', err);
    res.status(500).json({ error: 'Failed to update order' });
  }
});


router.put('/setOrderRejected/:orderId', (req, res) => {
  const { orderId } = req.params;

  OrderModel.findByIdAndUpdate(orderId, { orderStatus: 'rejected' }, { new: true })
    .then(updatedOrder => {
      if (!updatedOrder) {
        return res.status(404).json({ message: 'Order not found' });
      }
      res.json(updatedOrder);
    })
    .catch(err => res.status(500).json(err));
});

router.delete('/deleteOrder/:id', async (req, res) => {
  try {
    const orderId = req.params.id;

    const result = await OrderModel.findByIdAndDelete(orderId);

    if (!result) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.status(200).json({ message: 'Order deleted successfully' });
  } catch (error) {
    console.error('Error deleting order:', error);
    res.status(500).json({ error: 'Failed to delete order' });
  }
});

router.get('/get-orders', async (req, res) => {
  try {
    const { pageQuery, limitQuery, searchTerm } = req.query;
    const page = parseInt(pageQuery, 10) || 1;
    const limit = parseInt(limitQuery, 10) || 10;
    const offset = (page - 1) * limit;

    const filter = searchTerm ? { name: { $regex: new RegExp(searchTerm, 'i') } } : {};

    const orders = await OrderModel.find(filter)
      .skip(offset)
      .limit(limit)
      .exec();

    const total = await OrderModel.countDocuments(filter);

    res.json({
      data: orders,
      total,
      page,
      limit,
    });
  } catch (error) {
    console.error('Failed to fetch orders:', error);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

router.get('/getProductionPending', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const productionPending = await OrderModel.find({ orderStatus: 'productionPending' })
      .skip(skip)
      .limit(limit);

    const total = await OrderModel.countDocuments({ status: 'productionPending' });

    res.json({
      data: productionPending,
      total,
      page,
      limit,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
router.get('/getOrderCreated', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const searchTerm = req.query.searchTerm || '';

    // Aggregation to join orders with user data and filter by companyName
    const pipeline = [
      {
        $match: { orderStatus: 'created' }, // Filter orders with status 'created'
      },
      {
        $lookup: {
          from: 'users', // Collection name of users
          localField: 'userId', // Field in OrderModel
          foreignField: '_id', // Field in UserModel
          as: 'user', // The resulting field that will contain user information
        },
      },
      {
        $unwind: '$user', // Unwind to get user data as an object, not an array
      },
      {
        $match: {
          'user.companyName': { $regex: searchTerm, $options: 'i' }, // Search by companyName (case-insensitive)
        },
      },
      {
        $skip: skip, // Pagination
      },
      {
        $limit: limit,
      },
    ];

    const createdOrders = await OrderModel.aggregate(pipeline);

    // Get the total number of orders that match the search criteria
    const total = await OrderModel.aggregate([
      {
        $match: { orderStatus: 'created' },
      },
      {
        $lookup: {
          from: 'users',
          localField: 'userId',
          foreignField: '_id',
          as: 'user',
        },
      },
      {
        $unwind: '$user',
      },
      {
        $match: {
          'user.companyName': { $regex: searchTerm, $options: 'i' },
        },
      },
      {
        $count: 'total',
      },
    ]);

    const totalCount = total.length > 0 ? total[0].total : 0;

    res.json({
      data: createdOrders,
      total: totalCount,
      page,
      limit,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


router.get('/getOrderAccepted', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const searchTerm = req.query.searchTerm || '';
    const skip = (page - 1) * limit;

    // Step 1: Find users matching the search term (companyName)
    const users = await UserModel.find({
      companyName: { $regex: searchTerm, $options: 'i' } // Case-insensitive search
    }).select('_id'); // We only need the user IDs

    // Step 2: Find orders with the accepted status and userIds that match the search term
    const accepted = await OrderModel.find({
      orderStatus: 'accepted',
      userId: { $in: users.map(user => user._id) } // Only include orders for the matching users
    })
      .skip(skip)
      .limit(limit);

    const total = await OrderModel.countDocuments({
      orderStatus: 'accepted',
      userId: { $in: users.map(user => user._id) } // Total orders count matching the search
    });

    res.json({
      data: accepted,
      total,
      page,
      limit,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});




module.exports = router;
