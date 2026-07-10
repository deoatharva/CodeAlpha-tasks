const jwt = require('jsonwebtoken');
const { db } = require('../config/db');

const protect = async (req, res, next) => {
  let token;
  
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'umbrellahub_secret_jwt_token_key_987654321_!');

      // Fetch user from Firestore/mock to ensure they exist and get latest role
      const userDoc = await db.collection('users').doc(decoded.uid).get();
      if (!userDoc.exists) {
        return res.status(401).json({ success: false, message: 'Not authorized, user not found' });
      }

      const userData = userDoc.data();
      req.user = {
        uid: decoded.uid,
        email: decoded.email,
        role: userData.role || 'customer',
        fullName: userData.fullName
      };

      next();
    } catch (error) {
      console.error('Token validation error:', error.message);
      return res.status(401).json({ success: false, message: 'Not authorized, token validation failed' });
    }
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized, no token provided' });
  }
};

const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ success: false, message: 'Access denied, administrator role required' });
  }
};

module.exports = { protect, adminOnly };
