const express = require('express');
const { query } = require('../utils/database');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// POST /api/groups → create new group (leader only)
router.post('/', async (req, res) => {
  const userId = req.user.id;
  const { group_name, description, province, district, sector } = req.body;

  if (!group_name || !province || !district || !sector) {
    return res.status(400).json({ message: 'Group name, province, district, and sector are required' });
  }

  try {
    // Start transaction
    await query('BEGIN');

    // Create group
    const groupResult = await query(
      `INSERT INTO groups (group_name, description, leader_id, province, district, sector)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [group_name, description, userId, province, district, sector]
    );

    const group = groupResult.rows[0];

    // Add leader as member
    await query(
      `INSERT INTO group_members (group_id, user_id, role) VALUES ($1, $2, 'leader')`,
      [group.id, userId]
    );

    // Update total_members
    await query(`UPDATE groups SET total_members = 1 WHERE id = $1`, [group.id]);

    await query('COMMIT');

    res.status(201).json({
      message: 'Group created successfully',
      group: { ...group, total_members: 1 }
    });
  } catch (err) {
    await query('ROLLBACK');
    console.error('Create group error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/groups → list all groups
router.get('/', async (req, res) => {
  try {
    const result = await query(`
      SELECT g.*,
             u.firstname as leader_firstname,
             u.lastname as leader_lastname,
             u.phone as leader_phone
      FROM groups g
      LEFT JOIN users u ON g.leader_id = u.id
      ORDER BY g.created_at DESC
    `);

    res.json({ groups: result.rows });
  } catch (err) {
    console.error('Get groups error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/groups/:id → get group details with members
router.get('/:id', async (req, res) => {
  const groupId = req.params.id;
  const userId = req.user.id;

  try {
    // Get group details
    const groupResult = await query(`
      SELECT g.*,
             u.firstname as leader_firstname,
             u.lastname as leader_lastname,
             u.phone as leader_phone
      FROM groups g
      LEFT JOIN users u ON g.leader_id = u.id
      WHERE g.id = $1
    `, [groupId]);

    if (groupResult.rows.length === 0) {
      return res.status(404).json({ message: 'Group not found' });
    }

    const group = groupResult.rows[0];

    // Get group members
    const membersResult = await query(`
      SELECT gm.*,
             u.firstname, u.lastname, u.phone, u.email, u.username
      FROM group_members gm
      JOIN users u ON gm.user_id = u.id
      WHERE gm.group_id = $1
      ORDER BY gm.joined_at ASC
    `, [groupId]);

    // Check if current user is a member or leader
    const isMember = membersResult.rows.some(member => member.user_id === userId);
    const isLeader = group.leader_id === userId;

    res.json({
      group,
      members: membersResult.rows,
      isMember,
      isLeader
    });
  } catch (err) {
    console.error('Get group details error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/groups/:id/join → user requests to join group
router.post('/:id/join', async (req, res) => {
  const groupId = req.params.id;
  const userId = req.user.id;

  try {
    // Check if group exists
    const groupResult = await query('SELECT * FROM groups WHERE id = $1', [groupId]);
    if (groupResult.rows.length === 0) {
      return res.status(404).json({ message: 'Group not found' });
    }

    // Check if user is already a member
    const memberCheck = await query(
      'SELECT * FROM group_members WHERE group_id = $1 AND user_id = $2',
      [groupId, userId]
    );

    if (memberCheck.rows.length > 0) {
      return res.status(400).json({ message: 'You are already a member of this group' });
    }

    // Start transaction
    await query('BEGIN');

    // Add user as member
    await query(
      `INSERT INTO group_members (group_id, user_id, role) VALUES ($1, $2, 'member')`,
      [groupId, userId]
    );

    // Update total_members
    await query(`UPDATE groups SET total_members = total_members + 1 WHERE id = $1`, [groupId]);

    await query('COMMIT');

    res.json({ message: 'Successfully joined the group' });
  } catch (err) {
    await query('ROLLBACK');
    console.error('Join group error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/groups/:id/add-member → leader adds member by user_id or phone
router.post('/:id/add-member', async (req, res) => {
  const groupId = req.params.id;
  const leaderId = req.user.id;
  const { user_id, phone } = req.body;

  try {
    // Check if user is the leader of this group
    const groupResult = await query('SELECT * FROM groups WHERE id = $1 AND leader_id = $2', [groupId, leaderId]);
    if (groupResult.rows.length === 0) {
      return res.status(403).json({ message: 'Only group leader can add members' });
    }

    let targetUserId = user_id;

    // If phone is provided instead of user_id, find the user
    if (!targetUserId && phone) {
      const userResult = await query('SELECT id FROM users WHERE phone = $1 AND status = $2', [phone, 'approved']);
      if (userResult.rows.length === 0) {
        return res.status(404).json({ message: 'User not found or not approved' });
      }
      targetUserId = userResult.rows[0].id;
    }

    if (!targetUserId) {
      return res.status(400).json({ message: 'Either user_id or phone must be provided' });
    }

    // Check if target user is already a member
    const memberCheck = await query(
      'SELECT * FROM group_members WHERE group_id = $1 AND user_id = $2',
      [groupId, targetUserId]
    );

    if (memberCheck.rows.length > 0) {
      return res.status(400).json({ message: 'User is already a member of this group' });
    }

    // Start transaction
    await query('BEGIN');

    // Add user as member
    await query(
      `INSERT INTO group_members (group_id, user_id, role) VALUES ($1, $2, 'member')`,
      [groupId, targetUserId]
    );

    // Update total_members
    await query(`UPDATE groups SET total_members = total_members + 1 WHERE id = $1`, [groupId]);

    await query('COMMIT');

    res.json({ message: 'Member added successfully' });
  } catch (err) {
    await query('ROLLBACK');
    console.error('Add member error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// DELETE /api/groups/:id/remove-member/:userId → leader removes member
router.delete('/:id/remove-member/:userId', async (req, res) => {
  const groupId = req.params.id;
  const memberUserId = req.params.userId;
  const leaderId = req.user.id;

  try {
    // Check if user is the leader of this group
    const groupResult = await query('SELECT * FROM groups WHERE id = $1 AND leader_id = $2', [groupId, leaderId]);
    if (groupResult.rows.length === 0) {
      return res.status(403).json({ message: 'Only group leader can remove members' });
    }

    // Cannot remove the leader
    if (parseInt(memberUserId) === leaderId) {
      return res.status(400).json({ message: 'Cannot remove the group leader' });
    }

    // Check if member exists in the group
    const memberCheck = await query(
      'SELECT * FROM group_members WHERE group_id = $1 AND user_id = $2',
      [groupId, memberUserId]
    );

    if (memberCheck.rows.length === 0) {
      return res.status(404).json({ message: 'Member not found in this group' });
    }

    // Start transaction
    await query('BEGIN');

    // Remove member
    await query(
      'DELETE FROM group_members WHERE group_id = $1 AND user_id = $2',
      [groupId, memberUserId]
    );

    // Update total_members
    await query(`UPDATE groups SET total_members = total_members - 1 WHERE id = $1`, [groupId]);

    await query('COMMIT');

    res.json({ message: 'Member removed successfully' });
  } catch (err) {
    await query('ROLLBACK');
    console.error('Remove member error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;