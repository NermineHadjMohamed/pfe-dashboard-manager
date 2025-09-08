const express = require('express');
const OrderProduction = require('../models/OrderProduction'); 
const TaskTime = require('../models/taskTime'); 
const OrderModel = require('../models/Orders'); 
const UserModel = require('../models/user'); 

const router = express.Router();

async function calculateCompletion(orderProduction) {
    const roles = orderProduction.products.flatMap(product => product.roles);

    let completedTasks = 0;
    let totalTasks = 0;

    for (const role of roles) {
        for (const agentId of role.agents) {
            totalTasks++;

            
            const task = await TaskTime.findOne({
                agentId: agentId,
                roleId: role.roleId,
                orderId: orderProduction._id,
                finishTime: { $ne: null } 
            });

            if (task) {
                completedTasks++;
            }
        }
    }

    const completionPercentage = (completedTasks / totalTasks) * 100;
    return completionPercentage;
}


const determineStatus = (completionPercentage) => {
    if (completionPercentage === 0) {
        return 'Not Started';
    } else if (completionPercentage > 0 && completionPercentage < 100) {
        return 'In Progress';
    } else {
        return 'Completed';
    }
};


const calculateDaysRemaining = (expectedFinishDate) => {
    const today = new Date();
    const finishDate = new Date(expectedFinishDate);
    const timeDiff = finishDate - today; 
    const daysRemaining = Math.ceil(timeDiff / (1000 * 3600 * 24)); 
    return daysRemaining;
};


router.get('/order-status', async (req, res) => {
    const { page = 1, limit = 10 } = req.query; 

    try {
       
        const orderProductions = await OrderProduction.find()
            .populate('orderId')
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .exec();

        const results = [];

        for (const orderProduction of orderProductions) {
            const { orderId, expectedFinishDate } = orderProduction;

            
            const order = await OrderModel.findById(orderId).populate('userId');

            if (!order) continue; 

            const user = await UserModel.findById(order.userId);
            if (!user) continue; 
            const companyName = user.companyName;

            
            const completionPercentage = await calculateCompletion(orderProduction);
            const status = determineStatus(completionPercentage);
            const daysRemaining = calculateDaysRemaining(expectedFinishDate);

            
            results.push({
                companyName,
                completionPercentage: completionPercentage.toFixed(2), 
                status, 
                expectedFinishDate, 
                daysRemaining, 
            });
        }

        const count = await OrderProduction.countDocuments();
        res.json({
            totalOrders: count,
            totalPages: Math.ceil(count / limit),
            currentPage: page,
            orders: results,
        });
    } catch (error) {
        console.error('Error fetching order status:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

module.exports = router;
