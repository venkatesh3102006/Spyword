const mongoose = require('mongoose');

const playerSchema = new mongoose.Schema({
  id: { type: String, required: true },
  name: { type: String, required: true },
  isSpy: { type: Boolean, default: false },
  vote: { type: String, default: null },
  isConnected: { type: Boolean, default: true }
}, { _id: false });

const roomSchema = new mongoose.Schema({
  roomCode: { type: String, required: true, unique: true },
  players: [playerSchema],
  host: { type: String, required: true },
  gameState: {
    type: String,
    enum: ['lobby', 'role_reveal', 'discussion', 'voting', 'results'],
    default: 'lobby'
  },
  secretWord: { type: String, default: null },
  wordCategory: { type: String, default: null },
  spyId: { type: String, default: null },
  discussionEndTime: { type: Date, default: null },
  roundNumber: { type: Number, default: 1 },
  winnerTeam: { type: String, default: null },
  spyGuess: { type: String, default: null }
}, { timestamps: true });

module.exports = mongoose.model('Room', roomSchema);
