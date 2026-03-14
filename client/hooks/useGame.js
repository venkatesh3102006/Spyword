import { createContext, useContext, useReducer, useEffect, useCallback, useRef } from 'react';
import { connectSocket, getSocket } from '../socket/client';

const GameContext = createContext(null);

const initialState = {
  room: null,
  myRole: null,       // { isSpy, secretWord }
  results: null,      // reveal results data
  chatMessages: [],
  error: null,
  connecting: false,
  socketId: null,
};

function reducer(state, action) {
  switch (action.type) {
    case 'SET_ROOM': return { ...state, room: action.payload, error: null };
    case 'SET_ROLE': return { ...state, myRole: action.payload };
    case 'SET_RESULTS': return { ...state, results: action.payload };
    case 'ADD_CHAT': return { ...state, chatMessages: [...state.chatMessages.slice(-99), action.payload] };
    case 'CLEAR_CHAT': return { ...state, chatMessages: [] };
    case 'SET_ERROR': return { ...state, error: action.payload };
    case 'SET_CONNECTING': return { ...state, connecting: action.payload };
    case 'SET_SOCKET_ID': return { ...state, socketId: action.payload };
    case 'RESET':
      return { ...initialState, socketId: state.socketId };
    default: return state;
  }
}

export function GameProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    const socket = connectSocket();

    socket.on('connect', () => {
      dispatch({ type: 'SET_SOCKET_ID', payload: socket.id });
      dispatch({ type: 'SET_CONNECTING', payload: false });
    });

    socket.on('disconnect', () => {
      dispatch({ type: 'SET_CONNECTING', payload: false });
    });

    socket.on('player_joined', ({ room }) => {
      dispatch({ type: 'SET_ROOM', payload: room });
    });

    socket.on('player_left', ({ room }) => {
      dispatch({ type: 'SET_ROOM', payload: room });
    });

    socket.on('assign_roles', (data) => {
      dispatch({ type: 'SET_ROOM', payload: data.room });
      dispatch({ type: 'SET_ROLE', payload: { isSpy: data.isSpy, secretWord: data.secretWord } });
      dispatch({ type: 'CLEAR_CHAT' });
    });

    socket.on('discussion_started', ({ room }) => {
      dispatch({ type: 'SET_ROOM', payload: room });
    });

    socket.on('voting_started', ({ room }) => {
      dispatch({ type: 'SET_ROOM', payload: room });
    });

    socket.on('vote_updated', ({ room }) => {
      dispatch({ type: 'SET_ROOM', payload: room });
    });

    socket.on('reveal_results', (data) => {
      dispatch({ type: 'SET_ROOM', payload: data.room });
      dispatch({ type: 'SET_RESULTS', payload: data });
    });

    socket.on('round_reset', ({ room }) => {
      dispatch({ type: 'SET_ROOM', payload: room });
      dispatch({ type: 'SET_ROLE', payload: null });
      dispatch({ type: 'SET_RESULTS', payload: null });
      dispatch({ type: 'CLEAR_CHAT' });
    });

    socket.on('chat_message', (msg) => {
      dispatch({ type: 'ADD_CHAT', payload: msg });
    });

    socket.on('spy_guessed_wrong', ({ guess }) => {
      dispatch({ type: 'ADD_CHAT', payload: {
        senderId: 'system',
        senderName: 'System',
        message: `The spy guessed "${guess}" — WRONG!`,
        timestamp: Date.now(),
        isSystem: true
      }});
    });

    return () => {
      socket.off('connect');
      socket.off('disconnect');
      socket.off('player_joined');
      socket.off('player_left');
      socket.off('assign_roles');
      socket.off('discussion_started');
      socket.off('voting_started');
      socket.off('vote_updated');
      socket.off('reveal_results');
      socket.off('round_reset');
      socket.off('chat_message');
      socket.off('spy_guessed_wrong');
    };
  }, []);

  const createRoom = useCallback((playerName, callback) => {
    const socket = getSocket();
    dispatch({ type: 'SET_CONNECTING', payload: true });
    socket.emit('create_room', { playerName }, (res) => {
      dispatch({ type: 'SET_CONNECTING', payload: false });
      if (res.error) {
        dispatch({ type: 'SET_ERROR', payload: res.error });
      } else {
        dispatch({ type: 'SET_ROOM', payload: res.room });
      }
      if (callback) callback(res);
    });
  }, []);

  const joinRoom = useCallback((roomCode, playerName, callback) => {
    const socket = getSocket();
    dispatch({ type: 'SET_CONNECTING', payload: true });
    socket.emit('join_room', { roomCode, playerName }, (res) => {
      dispatch({ type: 'SET_CONNECTING', payload: false });
      if (res.error) {
        dispatch({ type: 'SET_ERROR', payload: res.error });
      } else {
        dispatch({ type: 'SET_ROOM', payload: res.room });
      }
      if (callback) callback(res);
    });
  }, []);

  const startGame = useCallback((roomCode) => {
    const socket = getSocket();
    socket.emit('start_game', { roomCode }, (res) => {
      if (res?.error) dispatch({ type: 'SET_ERROR', payload: res.error });
    });
  }, []);

  const startDiscussion = useCallback((roomCode) => {
    const socket = getSocket();
    socket.emit('start_discussion', { roomCode });
  }, []);

  const startVoting = useCallback((roomCode) => {
    const socket = getSocket();
    socket.emit('start_voting', { roomCode });
  }, []);

  const submitVote = useCallback((roomCode, votedForId) => {
    const socket = getSocket();
    socket.emit('submit_vote', { roomCode, votedForId }, (res) => {
      if (res?.error) dispatch({ type: 'SET_ERROR', payload: res.error });
    });
  }, []);

  const submitSpyGuess = useCallback((roomCode, guess, callback) => {
    const socket = getSocket();
    socket.emit('spy_guess', { roomCode, guess }, (res) => {
      if (res?.error) dispatch({ type: 'SET_ERROR', payload: res.error });
      if (callback) callback(res);
    });
  }, []);

  const nextRound = useCallback((roomCode) => {
    const socket = getSocket();
    socket.emit('next_round', { roomCode });
  }, []);

  const sendChat = useCallback((roomCode, message) => {
    const socket = getSocket();
    socket.emit('chat_message', { roomCode, message });
  }, []);

  const clearError = useCallback(() => {
    dispatch({ type: 'SET_ERROR', payload: null });
  }, []);

  const value = {
    ...state,
    createRoom,
    joinRoom,
    startGame,
    startDiscussion,
    startVoting,
    submitVote,
    submitSpyGuess,
    nextRound,
    sendChat,
    clearError,
    isHost: state.room && state.socketId && state.room.host === state.socketId,
    myPlayer: state.room?.players?.find(p => p.id === state.socketId)
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export const useGame = () => {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used within GameProvider');
  return ctx;
};
