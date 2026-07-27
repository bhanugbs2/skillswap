import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

const initialState = {
  bookings: [],
  currentSession: null,
  loading: false,
  error: null,
};

// Async Thunks
export const fetchBookings = createAsyncThunk('bookings/fetchBookings', async (status = '', { rejectWithValue }) => {
  try {
    const url = status ? `/bookings?status=${status}` : '/bookings';
    const res = await api.get(url);
    return res.data.bookings;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch bookings');
  }
});

export const bookSession = createAsyncThunk('bookings/bookSession', async (bookingData, { rejectWithValue }) => {
  try {
    const res = await api.post('/bookings', bookingData);
    return res.data.booking;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Booking request failed');
  }
});

export const cancelBooking = createAsyncThunk('bookings/cancelBooking', async (id, { rejectWithValue }) => {
  try {
    const res = await api.put(`/bookings/${id}/cancel`);
    return res.data.booking;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Cancellation failed');
  }
});

export const acceptBooking = createAsyncThunk('bookings/acceptBooking', async (id, { rejectWithValue }) => {
  try {
    const res = await api.put(`/bookings/${id}/accept`);
    return res.data.booking;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Acceptance failed');
  }
});

export const rejectBooking = createAsyncThunk('bookings/rejectBooking', async (id, { rejectWithValue }) => {
  try {
    const res = await api.put(`/bookings/${id}/reject`);
    return res.data.booking;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Rejection failed');
  }
});

export const rescheduleBooking = createAsyncThunk('bookings/rescheduleBooking', async ({ id, rescheduleData }, { rejectWithValue }) => {
  try {
    const res = await api.put(`/bookings/${id}/reschedule`, rescheduleData);
    return res.data.booking;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Rescheduling proposal failed');
  }
});

export const acceptRescheduleBooking = createAsyncThunk('bookings/acceptReschedule', async (id, { rejectWithValue }) => {
  try {
    const res = await api.put(`/bookings/${id}/accept-reschedule`);
    return res.data.booking;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Accepting reschedule failed');
  }
});

export const rejectRescheduleBooking = createAsyncThunk('bookings/rejectReschedule', async (id, { rejectWithValue }) => {
  try {
    const res = await api.put(`/bookings/${id}/reject-reschedule`);
    return res.data.booking;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Rejecting reschedule failed');
  }
});

export const fetchVideoSession = createAsyncThunk('bookings/fetchVideoSession', async (bookingId, { rejectWithValue }) => {
  try {
    const res = await api.get(`/bookings/${bookingId}/session`);
    return res.data.session;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Session not scheduled or active');
  }
});

const bookingSlice = createSlice({
  name: 'bookings',
  initialState,
  reducers: {
    clearCurrentSession: (state) => {
      state.currentSession = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // fetchBookings
      .addCase(fetchBookings.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchBookings.fulfilled, (state, action) => {
        state.loading = false;
        state.bookings = action.payload;
      })
      .addCase(fetchBookings.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // bookSession
      .addCase(bookSession.fulfilled, (state, action) => {
        state.bookings.push(action.payload);
      })
      // accept, reject, cancel, reschedule updates
      .addCase(acceptBooking.fulfilled, (state, action) => {
        const index = state.bookings.findIndex(b => b._id === action.payload._id);
        if (index !== -1) {
          state.bookings[index] = action.payload;
        }
      })
      .addCase(rejectBooking.fulfilled, (state, action) => {
        const index = state.bookings.findIndex(b => b._id === action.payload._id);
        if (index !== -1) {
          state.bookings[index] = action.payload;
        }
      })
      .addCase(cancelBooking.fulfilled, (state, action) => {
        const index = state.bookings.findIndex(b => b._id === action.payload._id);
        if (index !== -1) {
          state.bookings[index] = action.payload;
        }
      })
      .addCase(rescheduleBooking.fulfilled, (state, action) => {
        const index = state.bookings.findIndex(b => b._id === action.payload._id);
        if (index !== -1) {
          state.bookings[index] = action.payload;
        }
      })
      .addCase(acceptRescheduleBooking.fulfilled, (state, action) => {
        const index = state.bookings.findIndex(b => b._id === action.payload._id);
        if (index !== -1) {
          state.bookings[index] = action.payload;
        }
      })
      .addCase(rejectRescheduleBooking.fulfilled, (state, action) => {
        const index = state.bookings.findIndex(b => b._id === action.payload._id);
        if (index !== -1) {
          state.bookings[index] = action.payload;
        }
      })
      // fetchVideoSession
      .addCase(fetchVideoSession.fulfilled, (state, action) => {
        state.currentSession = action.payload;
      })
      .addCase(fetchVideoSession.rejected, (state) => {
        state.currentSession = null;
      });
  },
});

export const { clearCurrentSession } = bookingSlice.actions;
export default bookingSlice.reducer;
