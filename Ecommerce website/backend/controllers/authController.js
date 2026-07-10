const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { db, auth, isMock } = require('../config/db');

// Sign JWT Utility
const signToken = (uid, email, role) => {
  return jwt.sign(
    { uid, email, role },
    process.env.JWT_SECRET || 'umbrellahub_secret_jwt_token_key_987654321_!',
    { expiresIn: '30d' }
  );
};

// @desc    Register a new user & create profile
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res, next) => {
  try {
    const { email, password, fullName, phone } = req.body;

    if (!email || !password || !fullName) {
      return res.status(400).json({ success: false, message: 'Please provide name, email, and password' });
    }

    // Check if user already exists
    const userQuery = await db.collection('users').where('email', '==', email).get();
    if (userQuery.size > 0) {
      return res.status(400).json({ success: false, message: 'User already registered with this email' });
    }

    // Create Firebase User or local User
    let uid;
    const passwordHash = await bcrypt.hash(password, 10);

    if (!isMock) {
      try {
        const firebaseUser = await auth.createUser({
          email,
          password,
          displayName: fullName,
          phoneNumber: phone || undefined
        });
        uid = firebaseUser.uid;
      } catch (fbErr) {
        console.error('Firebase createUser error, using local fallback:', fbErr.message);
        uid = 'usr_' + Math.random().toString(36).substring(2, 15);
      }
    } else {
      uid = 'usr_' + Math.random().toString(36).substring(2, 15);
    }

    const newUser = {
      uid,
      fullName,
      email,
      phone: phone || '',
      role: 'customer',
      addresses: [],
      wishlist: [],
      createdAt: new Date().toISOString(),
      passwordHash // for mock credential checks
    };

    await db.collection('users').doc(uid).set(newUser);

    const token = signToken(uid, email, 'customer');

    res.status(201).json({
      success: true,
      token,
      user: {
        uid,
        fullName,
        email,
        phone: newUser.phone,
        role: 'customer',
        addresses: [],
        wishlist: []
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Authenticate user & get token (Local password login)
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please enter email and password' });
    }

    const userQuery = await db.collection('users').where('email', '==', email).get();
    if (userQuery.size === 0) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const userDoc = userQuery.docs[0];
    const userData = userDoc.data();

    // Verify Password
    if (!userData.passwordHash) {
      return res.status(401).json({ success: false, message: 'Account requires Google Sign-in or other method' });
    }

    const isMatch = await bcrypt.compare(password, userData.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const token = signToken(userData.uid, userData.email, userData.role || 'customer');

    res.json({
      success: true,
      token,
      user: {
        uid: userData.uid,
        fullName: userData.fullName,
        email: userData.email,
        phone: userData.phone || '',
        role: userData.role || 'customer',
        addresses: userData.addresses || [],
        wishlist: userData.wishlist || []
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Google Sign In & Auth Token verification
// @route   POST /api/auth/google
// @access  Public
exports.googleLogin = async (req, res, next) => {
  try {
    const { token: googleIdToken, email, fullName, uid: clientUid } = req.body;

    let uid = clientUid;
    let finalEmail = email;
    let finalName = fullName || 'Google User';

    // Verify token using Firebase if real environment
    if (!isMock && googleIdToken) {
      try {
        const decodedToken = await auth.verifyIdToken(googleIdToken);
        uid = decodedToken.uid;
        finalEmail = decodedToken.email;
        finalName = decodedToken.name || finalName;
      } catch (fbErr) {
        console.error('Google ID token verification failed:', fbErr.message);
        return res.status(401).json({ success: false, message: 'Invalid Google authentication token' });
      }
    }

    if (!uid || !finalEmail) {
      return res.status(400).json({ success: false, message: 'Missing user credentials from Google Login' });
    }

    // Check if user exists in database
    const userDoc = await db.collection('users').doc(uid).get();
    let userData;

    if (!userDoc.exists) {
      // Create user record
      userData = {
        uid,
        fullName: finalName,
        email: finalEmail,
        phone: '',
        role: 'customer',
        addresses: [],
        wishlist: [],
        createdAt: new Date().toISOString()
      };
      await db.collection('users').doc(uid).set(userData);
    } else {
      userData = userDoc.data();
    }

    const token = signToken(uid, finalEmail, userData.role || 'customer');

    res.json({
      success: true,
      token,
      user: {
        uid,
        fullName: userData.fullName,
        email: userData.email,
        phone: userData.phone || '',
        role: userData.role || 'customer',
        addresses: userData.addresses || [],
        wishlist: userData.wishlist || []
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/profile
// @access  Private
exports.getProfile = async (req, res, next) => {
  try {
    const userDoc = await db.collection('users').doc(req.user.uid).get();
    if (!userDoc.exists) {
      return res.status(404).json({ success: false, message: 'Profile not found' });
    }
    const userData = userDoc.data();
    // Exclude password hash
    delete userData.passwordHash;

    res.json({
      success: true,
      user: userData
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user profile details
// @route   PUT /api/auth/profile
// @access  Private
exports.updateProfile = async (req, res, next) => {
  try {
    const { fullName, phone } = req.body;
    const updateData = {};
    if (fullName) updateData.fullName = fullName;
    if (phone !== undefined) updateData.phone = phone;

    await db.collection('users').doc(req.user.uid).update(updateData);

    res.json({
      success: true,
      message: 'Profile updated successfully',
      fullName,
      phone
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add shipping address
// @route   POST /api/auth/addresses
// @access  Private
exports.addAddress = async (req, res, next) => {
  try {
    const { street, city, state, zip, country, isDefault } = req.body;

    if (!street || !city || !state || !zip || !country) {
      return res.status(400).json({ success: false, message: 'Please provide all address fields' });
    }

    const userRef = db.collection('users').doc(req.user.uid);
    const userDoc = await userRef.get();
    if (!userDoc.exists) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const userData = userDoc.data();
    let addresses = userData.addresses || [];

    const newAddress = {
      id: 'addr_' + Math.random().toString(36).substring(2, 9),
      street,
      city,
      state,
      zip,
      country,
      isDefault: !!isDefault
    };

    // If marked as default, unset previous default addresses
    if (newAddress.isDefault) {
      addresses = addresses.map(addr => ({ ...addr, isDefault: false }));
    } else if (addresses.length === 0) {
      newAddress.isDefault = true; // First address is default
    }

    addresses.push(newAddress);
    await userRef.update({ addresses });

    res.status(201).json({
      success: true,
      message: 'Address added successfully',
      addresses
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete shipping address
// @route   DELETE /api/auth/addresses/:id
// @access  Private
exports.deleteAddress = async (req, res, next) => {
  try {
    const addressId = req.params.id;
    const userRef = db.collection('users').doc(req.user.uid);
    const userDoc = await userRef.get();
    if (!userDoc.exists) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const userData = userDoc.data();
    let addresses = userData.addresses || [];
    
    const wasDefault = addresses.find(addr => addr.id === addressId)?.isDefault;
    addresses = addresses.filter(addr => addr.id !== addressId);

    // If default address was deleted, set the first remaining address as default
    if (wasDefault && addresses.length > 0) {
      addresses[0].isDefault = true;
    }

    await userRef.update({ addresses });

    res.json({
      success: true,
      message: 'Address deleted successfully',
      addresses
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add to / Remove from wishlist
// @route   POST /api/auth/wishlist
// @access  Private
exports.toggleWishlist = async (req, res, next) => {
  try {
    const { productId } = req.body;
    if (!productId) {
      return res.status(400).json({ success: false, message: 'Product ID required' });
    }

    const userRef = db.collection('users').doc(req.user.uid);
    const userDoc = await userRef.get();
    if (!userDoc.exists) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const userData = userDoc.data();
    let wishlist = userData.wishlist || [];

    const isAdded = wishlist.includes(productId);
    if (isAdded) {
      wishlist = wishlist.filter(id => id !== productId);
    } else {
      wishlist.push(productId);
    }

    await userRef.update({ wishlist });

    res.json({
      success: true,
      message: isAdded ? 'Removed from wishlist' : 'Added to wishlist',
      wishlist
    });
  } catch (error) {
    next(error);
  }
};
