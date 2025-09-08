// seedAdmin.js
const mongoose = require('mongoose');
const Admin = require('../models/Admin');

const seedAdmin = async () => {
    try {
        const adminExists = await Admin.findOne({ role: 'admin' });

        if (adminExists) {
            console.log('Admin user already exists');
            return;
        }

        const admin = new Admin({
            username: 'admin',
            email: 'nerminehadjmohamed@gmail.com',
            password:'nermine',
            role: 'admin',
        });

        await admin.save();
        console.log('Admin user created successfully');
    } catch (err) {
        console.error('Error creating admin user:', err);
    }
};

module.exports = seedAdmin;
