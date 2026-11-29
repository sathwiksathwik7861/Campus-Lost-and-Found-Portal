
const express = require('express');
const jwt = require('jsonwebtoken');
const Claim = require('../models/Claim');
const Item = require('../models/Item');

const router = express.Router();

// Verify student login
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

// Submit a claim for a found item
router.post('/', verifyToken, async (req, res) => {
    try {
        const { itemId, message } = req.body;

        if (!itemId || !message) {
            return res.status(400).json({
                message: 'Item ID and claim message are required'
            });
        }

        const item = await Item.findById(itemId);

        if (!item) {
            return res.status(404).json({
                message: 'Item not found'
            });
        }

        if (item.type !== 'found') {
            return res.status(400).json({
                message: 'Claims are only allowed for found items'
            });
        }

        if (item.reportedBy.toString() === req.userId) {
            return res.status(400).json({
                message: 'You cannot claim your own report'
            });
        }

        const existingClaim = await Claim.findOne({
            item: itemId,
            claimedBy: req.userId
        });

        if (existingClaim) {
            return res.status(409).json({
                message: 'You have already claimed this item'
            });
        }

        const claim = await Claim.create({
            item: itemId,
            claimedBy: req.userId,
            message
        });

        res.status(201).json({
            message: 'Claim submitted successfully',
            claim
        });
    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: 'Unable to submit claim'
        });
    }
});

// View claims submitted by the logged-in student
router.get('/my', verifyToken, async (req, res) => {
    try {
        const claims = await Claim.find({
            claimedBy: req.userId
        })
            .populate('item')
            .sort({ createdAt: -1 });

        res.json(claims);
    } catch (error) {
        res.status(500).json({
            message: 'Unable to get your claims'
        });
    }
});

module.exports = router;
