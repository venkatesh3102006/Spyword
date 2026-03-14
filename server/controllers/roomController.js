const Room = require('../models/Room');

const generateRoomCode = () => {
  return Math.floor(1000 + Math.random() * 9000).toString();
};

const createRoom = async (playerName, socketId) => {
  let roomCode;
  let exists = true;

  while (exists) {
    roomCode = generateRoomCode();
    const existing = await Room.findOne({ roomCode });
    exists = !!existing;
  }

  const room = new Room({
    roomCode,
    host: socketId,
    players: [{ id: socketId, name: playerName, isSpy: false, vote: null }],
    gameState: 'lobby'
  });

  await room.save();
  return room;
};

const joinRoom = async (roomCode, playerName, socketId) => {
  const room = await Room.findOne({ roomCode });

  if (!room) throw new Error('Room not found');
  if (room.gameState !== 'lobby') throw new Error('Game already in progress');
  if (room.players.length >= 10) throw new Error('Room is full');

  const nameExists = room.players.some(
    p => p.name.toLowerCase() === playerName.toLowerCase() && p.isConnected
  );
  if (nameExists) throw new Error('Username already taken in this room');

  room.players.push({ id: socketId, name: playerName, isSpy: false, vote: null });
  await room.save();
  return room;
};

const getRoom = async (roomCode) => {
  return await Room.findOne({ roomCode });
};

const getRoomBySocketId = async (socketId) => {
  return await Room.findOne({ 'players.id': socketId });
};

const removePlayer = async (socketId) => {
  const room = await Room.findOne({ 'players.id': socketId });
  if (!room) return null;

  room.players = room.players.filter(p => p.id !== socketId);

  if (room.players.length === 0) {
    await Room.deleteOne({ _id: room._id });
    return null;
  }

  if (room.host === socketId && room.players.length > 0) {
    room.host = room.players[0].id;
  }

  await room.save();
  return room;
};

module.exports = { createRoom, joinRoom, getRoom, getRoomBySocketId, removePlayer };
