
const express = require('express');
const jwt = require('jsonwebtoken');
const Item = require('../models/Item');

const router = express.Router();

// Check student login
const verifyToken = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
            message: 'Please log in first'
        });
    }

    try {
        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.userId = decoded.id;
        next();
    } catch (error) {
        return res.status(401).json({
            message: 'Invalid or expired login'
        });
    }
};

// Get recent reports
router.get('/', async (req, res) => {
    try {
        const items = await Item.find()
            .populate('reportedBy', 'name email')
            .sort({ createdAt: -1 });

        res.json(items);
    } catch (error) {
        res.status(500).json({
            message: 'Unable to get reports'
        });
    }
});

// Report a lost or found item
router.post('/', verifyToken, async (req, res) => {
    try {
        const {
            title,
            description,
            category,
            type,
            location,
            date,
            imageUrl
        } = req.body;

        if (!title || !description || !category ||
            !type || !location) {
            return res.status(400).json({
                message: 'Please fill in all required fields'
            });
        }

        if (!['lost', 'found'].includes(type)) {
            return res.status(400).json({
                message: 'Type must be lost or found'
            });
        }

        const item = await Item.create({
            title,
            description,
            category,
            type,
            location,
            date,
            imageUrl,
            reportedBy: req.userId
        });

        res.status(201).json({
            message: 'Item reported successfully',
            item
        });
    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: 'Unable to report item'
        });
    }
});

// Get one item
router.get('/:id', async (req, res) => {
    try {
        const item = await Item.findById(req.params.id)
            .populate('reportedBy', 'name email');

        if (!item) {
            return res.status(404).json({
                message: 'Item not found'
            });
        }

        res.json(item);
    } catch (error) {
        res.status(400).json({
            message: 'Invalid item ID'
        });
    }
});

module.exports = router;
