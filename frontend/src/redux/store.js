import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import skillReducer from './slices/skillSlice';
import bookingReducer from './slices/bookingSlice';
import chatReducer from './slices/chatSlice';
import notificationReducer from './slices/notificationSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    skill: skillReducer,
    booking: bookingReducer,
    chat: chatReducer,
    notification: notificationReducer,
  },
});
