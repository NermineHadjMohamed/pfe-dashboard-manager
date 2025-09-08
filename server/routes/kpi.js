const express = require('express');
const router = express.Router();
const TaskTimeModel = require('../models/taskTime'); 
const ProductModel = require('../models/Products'); 
const OrderModel = require('../models/Orders');
const AgentModel = require('../models/Agents'); 
const MaterialModel = require('../models/Materials'); 
const NfcTagModel = require('../models/NfcTags'); 

router.get('/api/trs', async (req, res) => {
    try {
        const taskTimes = await TaskTimeModel.find();

        const totalPlannedTime = 480; 
        let totalRunningTime = 0;
        let totalProduced = 0;

        taskTimes.forEach(task => {
            if (task.startTime && task.finishTime) {
                const startTime = new Date(task.startTime);
                const finishTime = new Date(task.finishTime);
                const runningTime = (finishTime - startTime) / (1000 * 60); 
                totalRunningTime += runningTime;
                totalProduced += task.quantity; 
            }
        });

        
        const trs = (totalRunningTime / totalPlannedTime) * 100;

        res.json({
            totalRunningTime,
            trs,
            totalProduced
        });
    } catch (error) {
        console.error('Error calculating TRS:', error);
        res.status(500).json({ message: 'Error calculating TRS' });
    }
});

router.get('/api/performance', async (req, res) => {
    try {
        const taskTimes = await TaskTimeModel.find();

        let totalRunningTime = 0;
        let totalPlannedTime = 480; 
        let totalFailures = 0; 
        let totalOrders = taskTimes.length; 

        taskTimes.forEach(task => {
            if (task.startTime && task.finishTime) {
                const startTime = new Date(task.startTime);
                const finishTime = new Date(task.finishTime);
                const runningTime = (finishTime - startTime) / (1000 * 60); 
                totalRunningTime += runningTime;
                if (!task.successful) totalFailures++; 
            }
        });

        const availability = (totalRunningTime / totalPlannedTime) * 100;
        const efficiency = ((totalOrders - totalFailures) / totalOrders) * 100 || 0;

        res.json({
            availability,
            efficiency,
            totalOrders,
            totalFailures
        });
    } catch (error) {
        console.error('Error calculating performance metrics:', error);
        res.status(500).json({ message: 'Error calculating performance metrics' });
    }
});

router.get('/api/statistics', async (req, res) => {
    try {
        const totalProducts = await ProductModel.countDocuments();
        const totalOrdersCompleted = await OrderModel.countDocuments({ orderStatus: 'completed' });
        const totalAgents = await AgentModel.countDocuments();
        const totalMaterials = await MaterialModel.countDocuments();
        const totalNfcTags = await NfcTagModel.countDocuments();

        res.json({
            totalProducts,
            totalOrdersCompleted,
            totalAgents,
            totalMaterials,
            totalNfcTags,
        });
    } catch (error) {
        console.error('Error fetching statistics:', error);
        res.status(500).json({ message: 'Error fetching statistics' });
    }
});

module.exports = router;
