const express = require('express');
const axios = require('axios');
const { query } = require('../utils/database');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// Service function for NID verification using ID Analyzer API
async function verifyNID(firstName, lastName, dob, nid) {
  // Load API key from environment variables
  const apiKey = process.env.ID_ANALYZER_API_KEY;

  if (!apiKey) {
    throw new Error('ID Analyzer API key not configured');
  }

  try {
    // Call ID Analyzer API (assuming POST endpoint with JSON payload)
    const response = await axios.post('https://api.idanalyzer.com/verify', {
      api_key: apiKey,
      first_name: firstName,
      last_name: lastName,
      dob: dob, // Expected format: YYYY-MM-DD
      nid: nid
    }, {
      headers: {
        'Content-Type': 'application/json'
      }
    });

    // Check API response for success
    if (response.data && response.data.success) {
      return { success: true, data: response.data };
    } else {
      return { success: false, error: response.data?.error || 'Verification failed' };
    }
  } catch (error) {
    console.error('ID Analyzer API call error:', error.message);
    return { success: false, error: error.response?.data?.error || error.message };
  }
}

// Express route for NID verification
router.post('/verify-nid', authMiddleware, async (req, res) => {
  const { firstName, lastName, dob, nid } = req.body;
  const userId = req.user.id;

  // Validate required input fields
  if (!firstName || !lastName || !dob || !nid) {
    return res.status(400).json({
      message: 'All fields are required: firstName, lastName, dob, nid'
    });
  }

  // Basic input validation
  if (typeof firstName !== 'string' || typeof lastName !== 'string' ||
      typeof dob !== 'string' || typeof nid !== 'string') {
    return res.status(400).json({
      message: 'Invalid input types. All fields must be strings.'
    });
  }

  try {
    // Call the verification service
    const verificationResult = await verifyNID(firstName, lastName, dob, nid);

    if (verificationResult.success) {
      // Update user status to 'verified' in PostgreSQL
      await query(`UPDATE users SET status = 'verified' WHERE id = $1`, [userId]);

      // Log successful verification result
      console.log(`NID verification successful for user ${userId}:`, {
        firstName,
        lastName,
        dob,
        nid,
        apiResponse: verificationResult.data,
        timestamp: new Date().toISOString()
      });

      res.json({
        message: 'NID verified successfully',
        verified: true,
        userId: userId
      });
    } else {
      // Log failed verification attempt
      console.log(`NID verification failed for user ${userId}:`, {
        firstName,
        lastName,
        dob,
        nid,
        error: verificationResult.error,
        timestamp: new Date().toISOString()
      });

      res.status(400).json({
        message: 'NID verification failed',
        verified: false,
        error: verificationResult.error
      });
    }
  } catch (err) {
    // Handle unexpected errors safely
    console.error('Unexpected error during NID verification:', err);
    res.status(500).json({
      message: 'Server error during NID verification',
      verified: false
    });
  }
});

module.exports = router;