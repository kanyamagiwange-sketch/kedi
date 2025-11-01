const express = require('express');
const bcrypt = require('bcrypt');
const { query } = require('../utils/database');
const { generateToken, groupAuthMiddleware, adminMiddleware } = require('../middleware/auth');

const router = express.Router();

// Generate group code
const generateGroupCode = async () => {
  const currentYear = new Date().getFullYear().toString().slice(-2);
  const prefix = 'KEDI-G-';

  // Get the next sequential number
  const result = await query('SELECT COUNT(*) as count FROM groups');
  const groupCount = parseInt(result.rows[0].count) || 0;
  const sequentialNumber = (groupCount + 1).toString().padStart(3, '0');

  return `${prefix}${sequentialNumber}`;
};

// Register Group
router.post('/register', async (req, res) => {
  const { group_name, leader_name, leader_phone, province, district, sector, number_of_members, password } = req.body;

  if (!group_name || !leader_name || !leader_phone || !province || !district || !sector || !number_of_members || !password) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  // Validate phone number format (exactly 10 digits)
  const phoneRegex = /^\d{10}$/;
  if (!phoneRegex.test(leader_phone)) {
    return res.status(400).json({ message: 'Leader phone number must be exactly 10 digits' });
  }

  const passwordRegex = /^(?=.*[0-9])(?=.*[!@#$%^&*]).{8,}$/;
  if (!passwordRegex.test(password)) {
    return res.status(400).json({ message: 'Password must be at least 8 characters long, include a number and a special character' });
  }

  try {
    // Check if group_name is already taken
    const groupNameCheck = await query('SELECT id FROM groups WHERE group_name = ?', [group_name]);
    if (groupNameCheck.rows.length > 0) {
      return res.status(400).json({ message: 'Group name already exists' });
    }

    // Check if leader_phone is already taken
    const phoneCheck = await query('SELECT id FROM groups WHERE leader_phone = ?', [leader_phone]);
    if (phoneCheck.rows.length > 0) {
      return res.status(400).json({ message: 'Leader phone number already exists' });
    }

    const hash = await bcrypt.hash(password, 10);
    const groupCode = await generateGroupCode();

    const result = await query(
      `INSERT INTO groups (group_name, group_code, leader_name, leader_phone, province, district, sector, number_of_members, password, status, balance)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', 0)`,
      [group_name, groupCode, leader_name, leader_phone, province, district, sector, number_of_members, hash]
    );

    const token = generateToken({ id: result.lastID, type: 'group', group_code: groupCode });

    res.status(201).json({
      message: 'Group registered successfully, wait for admin approval',
      group_code: groupCode,
      token
    });
  } catch (err) {
    console.error('Group registration error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Login Group
router.post('/login', async (req, res) => {
  const { group_code, password } = req.body;

  if (!group_code || !password) {
    return res.status(400).json({ message: 'Group code and password are required' });
  }

  try {
    const result = await query('SELECT * FROM groups WHERE group_code = ?', [group_code]);
    const group = result.rows[0];

    if (!group) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    if (group.status !== 'approved') {
      return res.status(403).json({ message: 'Group not approved yet' });
    }

    const match = await bcrypt.compare(password, group.password);
    if (!match) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const token = generateToken({ id: group.id, type: 'group', group_code: group.group_code });

    res.json({
      token,
      group: {
        id: group.id,
        group_name: group.group_name,
        group_code: group.group_code,
        leader_name: group.leader_name,
        province: group.province,
        district: group.district,
        sector: group.sector,
        number_of_members: group.number_of_members,
        balance: group.balance,
        status: group.status
      },
      message: 'Login successful'
    });
  } catch (err) {
    console.error('Group login error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// View Group Profile (Protected)
router.get('/profile', groupAuthMiddleware, async (req, res) => {
  const groupId = req.group.id;

  try {
    const result = await query('SELECT * FROM groups WHERE id = ?', [groupId]);
    const group = result.rows[0];

    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    res.json({
      group: {
        id: group.id,
        group_name: group.group_name,
        group_code: group.group_code,
        leader_name: group.leader_name,
        leader_phone: group.leader_phone,
        province: group.province,
        district: group.district,
        sector: group.sector,
        number_of_members: group.number_of_members,
        balance: group.balance,
        status: group.status,
        created_at: group.created_at
      }
    });
  } catch (err) {
    console.error('Get group profile error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Manage Group Members (Optional - Add Member)
router.post('/:id/add-member', async (req, res) => {
  const groupId = req.params.id;
  const { user_id, phone } = req.body;

  // This would require group auth middleware to check if the requester is the group leader
  // For now, we'll assume it's called by the group itself or admin

  try {
    let targetUserId = user_id;

    if (!targetUserId && phone) {
      const userResult = await query('SELECT id FROM users WHERE phone = ? AND status = ?', [phone, 'approved']);
      if (userResult.rows.length === 0) {
        return res.status(404).json({ message: 'User not found or not approved' });
      }
      targetUserId = userResult.rows[0].id;
    }

    if (!targetUserId) {
      return res.status(400).json({ message: 'Either user_id or phone must be provided' });
    }

    // Check if user is already a member
    const memberCheck = await query('SELECT * FROM group_members WHERE group_id = ? AND user_id = ?', [groupId, targetUserId]);
    if (memberCheck.rows.length > 0) {
      return res.status(400).json({ message: 'User is already a member of this group' });
    }

    await query('INSERT INTO group_members (group_id, user_id) VALUES (?, ?)', [groupId, targetUserId]);

    // Update member count
    await query('UPDATE groups SET number_of_members = number_of_members + 1 WHERE id = ?', [groupId]);

    res.json({ message: 'Member added successfully' });
  } catch (err) {
    console.error('Add member error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Remove Member
router.delete('/:id/remove-member/:userId', async (req, res) => {
  const groupId = req.params.id;
  const memberUserId = req.params.userId;

  try {
    // Check if member exists in the group
    const memberCheck = await query('SELECT * FROM group_members WHERE group_id = ? AND user_id = ?', [groupId, memberUserId]);
    if (memberCheck.rows.length === 0) {
      return res.status(404).json({ message: 'Member not found in this group' });
    }

    await query('DELETE FROM group_members WHERE group_id = ? AND user_id = ?', [groupId, memberUserId]);

    // Update member count
    await query('UPDATE groups SET number_of_members = number_of_members - 1 WHERE id = ?', [groupId]);

    res.json({ message: 'Member removed successfully' });
  } catch (err) {
    console.error('Remove member error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get Group Members
router.get('/:id/members', async (req, res) => {
  const groupId = req.params.id;

  try {
    const result = await query(`
      SELECT gm.*, u.firstname, u.lastname, u.phone, u.email, u.username
      FROM group_members gm
      JOIN users u ON gm.user_id = u.id
      WHERE gm.group_id = ?
      ORDER BY gm.joined_at ASC
    `, [groupId]);

    res.json({ members: result.rows });
  } catch (err) {
    console.error('Get group members error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin Controls
router.get('/admin/groups', adminMiddleware, async (req, res) => {
  try {
    const result = await query('SELECT * FROM groups ORDER BY created_at DESC');
    res.json({ groups: result.rows });
  } catch (err) {
    console.error('Get all groups error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

router.patch('/admin/groups/:id/approve', adminMiddleware, async (req, res) => {
  const groupId = req.params.id;

  try {
    await query('UPDATE groups SET status = ? WHERE id = ?', ['approved', groupId]);
    res.json({ message: 'Group approved successfully' });
  } catch (err) {
    console.error('Approve group error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

router.patch('/admin/groups/:id/deactivate', adminMiddleware, async (req, res) => {
  const groupId = req.params.id;

  try {
    await query('UPDATE groups SET status = ? WHERE id = ?', ['inactive', groupId]);
    res.json({ message: 'Group deactivated successfully' });
  } catch (err) {
    console.error('Deactivate group error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;