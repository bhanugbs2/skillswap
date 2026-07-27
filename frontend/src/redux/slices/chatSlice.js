import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

const initialState = {
  chats: [],
  messages: [],
  activeChatPartner: null,
  onlineUsers: [],
  typingStatus: {},
  loading: false,
  error: null,
};

// Async Thunks
export const fetchChatThreads = createAsyncThunk('chat/fetchChatThreads', async (_, { rejectWithValue }) => {
  try {
    const res = await api.get('/chat/threads');
    return res.data.chats;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch chat inbox');
  }
});

export const fetchChatHistory = createAsyncThunk('chat/fetchChatHistory', async (partnerId, { rejectWithValue }) => {
  try {
    const res = await api.get(`/chat/messages/${partnerId}`);
    return res.data.messages;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch chat logs');
  }
});

export const postMessage = createAsyncThunk('chat/postMessage', async ({ receiverId, content, imageFile }, { rejectWithValue }) => {
  try {
    const formData = new FormData();
    formData.append('receiverId', receiverId);
    if (content) formData.append('content', content);
    if (imageFile) formData.append('image', imageFile);

    const res = await api.post('/chat', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data.message; // returns populated message
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to send message');
  }
});

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    setActiveChatPartner: (state, action) => {
      state.activeChatPartner = action.payload;
    },
    receiveMessage: (state, action) => {
      const msg = action.payload;
      // If message is from our active chat partner, append it to messages
      if (state.activeChatPartner && 
          (msg.sender._id === state.activeChatPartner._id || msg.receiver._id === state.activeChatPartner._id)) {
        state.messages.push(msg);
      }
      
      // Update or insert into threads list
      const partner = msg.sender._id === msg.receiver._id ? msg.sender : 
                      (msg.sender._id === state.activeChatPartner?._id || msg.sender._id !== msg.receiver._id && msg.sender._id !== state.activeChatPartner?._id ? msg.sender : msg.receiver);
      
      const threadIndex = state.chats.findIndex(c => c.user._id === partner._id);
      const isUnread = state.activeChatPartner?._id !== msg.sender._id;

      if (threadIndex !== -1) {
        state.chats[threadIndex].lastMessage = msg;
        if (isUnread) {
          state.chats[threadIndex].unreadCount += 1;
        }
        // Move to top
        const thread = state.chats.splice(threadIndex, 1)[0];
        state.chats.unshift(thread);
      } else {
        state.chats.unshift({
          user: partner,
          lastMessage: msg,
          unreadCount: isUnread ? 1 : 0
        });
      }
    },
    updateOnlineUsers: (state, action) => {
      state.onlineUsers = action.payload;
    },
    updateTypingStatus: (state, action) => {
      const { senderId, isTyping } = action.payload;
      state.typingStatus[senderId] = isTyping;
    },
    markChatAsRead: (state, action) => {
      const partnerId = action.payload;
      const threadIndex = state.chats.findIndex(c => c.user._id === partnerId);
      if (threadIndex !== -1) {
        state.chats[threadIndex].unreadCount = 0;
      }
    },
    clearChatHistory: (state) => {
      state.messages = [];
      state.activeChatPartner = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // fetchChatThreads
      .addCase(fetchChatThreads.fulfilled, (state, action) => {
        state.chats = action.payload;
      })
      // fetchChatHistory
      .addCase(fetchChatHistory.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchChatHistory.fulfilled, (state, action) => {
        state.loading = false;
        state.messages = action.payload;
      })
      .addCase(fetchChatHistory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // postMessage
      .addCase(postMessage.fulfilled, (state, action) => {
        state.messages.push(action.payload);
        
        // Update last message in threads
        const receiverId = action.payload.receiver._id;
        const threadIndex = state.chats.findIndex(c => c.user._id === receiverId);
        if (threadIndex !== -1) {
          state.chats[threadIndex].lastMessage = action.payload;
          const thread = state.chats.splice(threadIndex, 1)[0];
          state.chats.unshift(thread);
        }
      });
  },
});

export const {
  setActiveChatPartner,
  receiveMessage,
  updateOnlineUsers,
  updateTypingStatus,
  markChatAsRead,
  clearChatHistory
} = chatSlice.actions;

export default chatSlice.reducer;
