const {
  createRoom,
  joinRoom,
  getRoomBySocketId,
  removePlayer
} = require('../controllers/roomController');

const {
  startGame,
  startDiscussion,
  startVoting,
  submitVote,
  submitSpyGuess,
  revealResults,
  nextRound
} = require('../controllers/gameController');

const safeRoom = (room) => {
  if (!room) return null;
  return {
    roomCode: room.roomCode,
    host: room.host,
    gameState: room.gameState,
    players: room.players.map(p => ({
      id: p.id,
      name: p.name,
      isSpy: p.isSpy,
      vote: p.vote,
      isConnected: p.isConnected
    })),
    roundNumber: room.roundNumber,
    discussionEndTime: room.discussionEndTime
  };
};

module.exports = (io) => {
  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id}`);

    // ─── CREATE ROOM ─────────────────────────────────────────────
    socket.on('create_room', async ({ playerName }, callback) => {
      try {
        if (!playerName || playerName.trim().length < 2) {
          return callback({ error: 'Name must be at least 2 characters' });
        }
        const room = await createRoom(playerName.trim(), socket.id);
        socket.join(room.roomCode);
        callback({ success: true, room: safeRoom(room) });
      } catch (err) {
        callback({ error: err.message });
      }
    });

    // ─── JOIN ROOM ────────────────────────────────────────────────
    socket.on('join_room', async ({ roomCode, playerName }, callback) => {
      try {
        if (!playerName || playerName.trim().length < 2) {
          return callback({ error: 'Name must be at least 2 characters' });
        }
        if (!roomCode || roomCode.trim().length !== 4) {
          return callback({ error: 'Invalid room code' });
        }
        const room = await joinRoom(roomCode.trim(), playerName.trim(), socket.id);
        socket.join(room.roomCode);

        // Notify others
        socket.to(room.roomCode).emit('player_joined', {
          room: safeRoom(room),
          newPlayer: { id: socket.id, name: playerName.trim() }
        });

        callback({ success: true, room: safeRoom(room) });
      } catch (err) {
        callback({ error: err.message });
      }
    });

    // ─── START GAME ───────────────────────────────────────────────
    socket.on('start_game', async ({ roomCode }, callback) => {
      try {
        const room = await startGame(roomCode, socket.id);

        // Send each player their private role
        room.players.forEach(player => {
          const roleData = {
            isSpy: player.isSpy,
            secretWord: player.isSpy ? null : room.secretWord,
            gameState: room.gameState,
            room: safeRoom(room)
          };
          io.to(player.id).emit('assign_roles', roleData);
        });

        if (callback) callback({ success: true });
      } catch (err) {
        if (callback) callback({ error: err.message });
      }
    });

    // ─── START DISCUSSION ─────────────────────────────────────────
    socket.on('start_discussion', async ({ roomCode }, callback) => {
      try {
        const room = await startDiscussion(roomCode);
        io.to(roomCode).emit('discussion_started', {
          room: safeRoom(room),
          discussionEndTime: room.discussionEndTime
        });
        if (callback) callback({ success: true });

        // Auto-start voting when timer ends
        const remaining = new Date(room.discussionEndTime) - Date.now();
        setTimeout(async () => {
          try {
            const currentRoom = await require('../models/Room').findOne({ roomCode });
            if (currentRoom && currentRoom.gameState === 'discussion') {
              const updatedRoom = await startVoting(roomCode);
              io.to(roomCode).emit('voting_started', { room: safeRoom(updatedRoom) });
            }
          } catch (e) { console.error(e); }
        }, remaining);
      } catch (err) {
        if (callback) callback({ error: err.message });
      }
    });

    // ─── MANUAL START VOTING ──────────────────────────────────────
    socket.on('start_voting', async ({ roomCode }, callback) => {
      try {
        const room = await startVoting(roomCode);
        io.to(roomCode).emit('voting_started', { room: safeRoom(room) });
        if (callback) callback({ success: true });
      } catch (err) {
        if (callback) callback({ error: err.message });
      }
    });

    // ─── SUBMIT VOTE ──────────────────────────────────────────────
    socket.on('submit_vote', async ({ roomCode, votedForId }, callback) => {
      try {
        const { room, allVoted } = await submitVote(roomCode, socket.id, votedForId);
        io.to(roomCode).emit('vote_updated', { room: safeRoom(room) });

        if (allVoted) {
          const result = await revealResults(roomCode);
          io.to(roomCode).emit('reveal_results', {
            room: safeRoom(result.room),
            secretWord: result.room.secretWord,
            spyId: result.room.spyId,
            spyName: result.room.players.find(p => p.id === result.room.spyId)?.name,
            voteCounts: result.voteCounts,
            mostVotedId: result.mostVotedId,
            spyWasVotedOut: result.spyWasVotedOut,
            winnerTeam: result.room.winnerTeam
          });
        }

        if (callback) callback({ success: true });
      } catch (err) {
        if (callback) callback({ error: err.message });
      }
    });

    // ─── SPY GUESS ────────────────────────────────────────────────
    socket.on('spy_guess', async ({ roomCode, guess }, callback) => {
      try {
        const { room, spyWins } = await submitSpyGuess(roomCode, socket.id, guess);
        if (spyWins) {
          io.to(roomCode).emit('reveal_results', {
            room: safeRoom(room),
            secretWord: room.secretWord,
            spyId: room.spyId,
            spyName: room.players.find(p => p.id === room.spyId)?.name,
            voteCounts: {},
            mostVotedId: null,
            spyWasVotedOut: false,
            winnerTeam: 'spy',
            spyGuessedCorrectly: true,
            spyGuess: guess
          });
        } else {
          io.to(roomCode).emit('spy_guessed_wrong', { guess });
        }
        if (callback) callback({ success: true, spyWins });
      } catch (err) {
        if (callback) callback({ error: err.message });
      }
    });

    // ─── REVEAL RESULTS (manual) ──────────────────────────────────
    socket.on('reveal_results', async ({ roomCode }, callback) => {
      try {
        const result = await revealResults(roomCode);
        io.to(roomCode).emit('reveal_results', {
          room: safeRoom(result.room),
          secretWord: result.room.secretWord,
          spyId: result.room.spyId,
          spyName: result.room.players.find(p => p.id === result.room.spyId)?.name,
          voteCounts: result.voteCounts,
          mostVotedId: result.mostVotedId,
          spyWasVotedOut: result.spyWasVotedOut,
          winnerTeam: result.room.winnerTeam
        });
        if (callback) callback({ success: true });
      } catch (err) {
        if (callback) callback({ error: err.message });
      }
    });

    // ─── NEXT ROUND ───────────────────────────────────────────────
    socket.on('next_round', async ({ roomCode }, callback) => {
      try {
        const room = await nextRound(roomCode);
        io.to(roomCode).emit('round_reset', { room: safeRoom(room) });
        if (callback) callback({ success: true });
      } catch (err) {
        if (callback) callback({ error: err.message });
      }
    });

    // ─── CHAT MESSAGE ─────────────────────────────────────────────
    socket.on('chat_message', async ({ roomCode, message }) => {
      const room = await getRoomBySocketId(socket.id);
      if (!room) return;
      const player = room.players.find(p => p.id === socket.id);
      if (!player) return;

      io.to(roomCode).emit('chat_message', {
        senderId: socket.id,
        senderName: player.name,
        message: message.slice(0, 200),
        timestamp: Date.now()
      });
    });

    // ─── DISCONNECT ───────────────────────────────────────────────
    socket.on('disconnect', async () => {
      console.log(`Socket disconnected: ${socket.id}`);
      try {
        const room = await removePlayer(socket.id);
        if (room) {
          io.to(room.roomCode).emit('player_left', {
            room: safeRoom(room),
            leftPlayerId: socket.id
          });
        }
      } catch (err) {
        console.error('Disconnect error:', err);
      }
    });
  });
};
