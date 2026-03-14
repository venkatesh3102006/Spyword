const Room = require('../models/Room');
const { getRandomWord } = require('../utils/wordDatabase');

const DISCUSSION_DURATION = 3 * 60 * 1000; // 3 minutes

const startGame = async (roomCode, socketId) => {
  const room = await Room.findOne({ roomCode });

  if (!room) throw new Error('Room not found');
  if (room.host !== socketId) throw new Error('Only host can start the game');
  if (room.players.length < 3) throw new Error('Need at least 3 players to start');

  const secretWord = getRandomWord();
  const spyIndex = Math.floor(Math.random() * room.players.length);

  room.players = room.players.map((p, i) => ({
    ...p.toObject(),
    isSpy: i === spyIndex,
    vote: null
  }));

  room.spyId = room.players[spyIndex].id;
  room.secretWord = secretWord;
  room.gameState = 'role_reveal';
  room.winnerTeam = null;
  room.spyGuess = null;

  await room.save();
  return room;
};

const startDiscussion = async (roomCode) => {
  const room = await Room.findOne({ roomCode });
  if (!room) throw new Error('Room not found');

  room.gameState = 'discussion';
  room.discussionEndTime = new Date(Date.now() + DISCUSSION_DURATION);
  await room.save();
  return room;
};

const startVoting = async (roomCode) => {
  const room = await Room.findOne({ roomCode });
  if (!room) throw new Error('Room not found');

  room.gameState = 'voting';
  await room.save();
  return room;
};

const submitVote = async (roomCode, voterId, votedForId) => {
  const room = await Room.findOne({ roomCode });
  if (!room) throw new Error('Room not found');
  if (room.gameState !== 'voting') throw new Error('Not in voting phase');

  const voter = room.players.find(p => p.id === voterId);
  if (!voter) throw new Error('Player not found');
  if (voter.vote) throw new Error('Already voted');

  voter.vote = votedForId;
  await room.save();

  const allVoted = room.players.every(p => p.vote !== null);
  return { room, allVoted };
};

const submitSpyGuess = async (roomCode, spyId, guess) => {
  const room = await Room.findOne({ roomCode });
  if (!room) throw new Error('Room not found');
  if (room.spyId !== spyId) throw new Error('Only the spy can guess');

  room.spyGuess = guess;
  const correct = guess.toLowerCase().trim() === room.secretWord.toLowerCase().trim();
  if (correct) {
    room.winnerTeam = 'spy';
    room.gameState = 'results';
    await room.save();
    return { room, spyWins: true };
  }

  await room.save();
  return { room, spyWins: false };
};

const revealResults = async (roomCode) => {
  const room = await Room.findOne({ roomCode });
  if (!room) throw new Error('Room not found');

  // Count votes
  const voteCounts = {};
  room.players.forEach(p => {
    if (p.vote) {
      voteCounts[p.vote] = (voteCounts[p.vote] || 0) + 1;
    }
  });

  // Find most voted player
  let maxVotes = 0;
  let mostVotedId = null;
  Object.entries(voteCounts).forEach(([id, count]) => {
    if (count > maxVotes) {
      maxVotes = count;
      mostVotedId = id;
    }
  });

  const spyWasVotedOut = mostVotedId === room.spyId;
  room.winnerTeam = spyWasVotedOut ? 'players' : 'spy';
  room.gameState = 'results';
  await room.save();

  return { room, voteCounts, mostVotedId, spyWasVotedOut };
};

const nextRound = async (roomCode) => {
  const room = await Room.findOne({ roomCode });
  if (!room) throw new Error('Room not found');

  room.players = room.players.map(p => ({
    ...p.toObject(),
    isSpy: false,
    vote: null
  }));

  room.gameState = 'lobby';
  room.secretWord = null;
  room.spyId = null;
  room.discussionEndTime = null;
  room.winnerTeam = null;
  room.spyGuess = null;
  room.roundNumber += 1;

  await room.save();
  return room;
};

module.exports = {
  startGame,
  startDiscussion,
  startVoting,
  submitVote,
  submitSpyGuess,
  revealResults,
  nextRound
};
