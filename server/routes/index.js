const express = require('express');
const router = express.Router();
const Room = require('../models/Room');

router.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

router.get('/room/:code', async (req, res) => {
  try {
    const room = await Room.findOne({ roomCode: req.params.code });
    if (!room) return res.status(404).json({ error: 'Room not found' });
    res.json({
      roomCode: room.roomCode,
      playerCount: room.players.length,
      gameState: room.gameState
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
