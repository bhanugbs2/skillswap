import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

const initialState = {
  skills: [],
  categories: [],
  trending: [],
  currentSkill: null,
  currentReviews: [],
  pagination: { total: 0, page: 1, pages: 1 },
  loading: false,
  error: null,
};

// Async Thunks
export const fetchSkills = createAsyncThunk('skills/fetchSkills', async (params = {}, { rejectWithValue }) => {
  try {
    const query = new URLSearchParams(params).toString();
    const res = await api.get(`/skills?${query}`);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch skills');
  }
});

export const fetchSkillById = createAsyncThunk('skills/fetchSkillById', async (id, { rejectWithValue }) => {
  try {
    const res = await api.get(`/skills/${id}`);
    return res.data; // contains skill and reviews
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch skill details');
  }
});

export const fetchCategories = createAsyncThunk('skills/fetchCategories', async (_, { rejectWithValue }) => {
  try {
    const res = await api.get('/skills/categories');
    return res.data.categories;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch categories');
  }
});

export const fetchTrendingSkills = createAsyncThunk('skills/fetchTrendingSkills', async (_, { rejectWithValue }) => {
  try {
    const res = await api.get('/skills/trending');
    return res.data.skills;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch trending skills');
  }
});

export const createSkill = createAsyncThunk('skills/createSkill', async (formData, { rejectWithValue }) => {
  try {
    const res = await api.post('/skills', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data.skill;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to create skill listing');
  }
});

export const updateSkill = createAsyncThunk('skills/updateSkill', async ({ id, formData }, { rejectWithValue }) => {
  try {
    const res = await api.put(`/skills/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data.skill;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to update skill listing');
  }
});

export const deleteSkill = createAsyncThunk('skills/deleteSkill', async (id, { rejectWithValue }) => {
  try {
    await api.delete(`/skills/${id}`);
    return id;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to delete skill');
  }
});

const skillSlice = createSlice({
  name: 'skills',
  initialState,
  reducers: {
    clearCurrentSkill: (state) => {
      state.currentSkill = null;
      state.currentReviews = [];
    }
  },
  extraReducers: (builder) => {
    builder
      // fetchSkills
      .addCase(fetchSkills.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchSkills.fulfilled, (state, action) => {
        state.loading = false;
        state.skills = action.payload.skills;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchSkills.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // fetchSkillById
      .addCase(fetchSkillById.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchSkillById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentSkill = action.payload.skill;
        state.currentReviews = action.payload.reviews;
      })
      .addCase(fetchSkillById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // fetchCategories
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.categories = action.payload;
      })
      // fetchTrendingSkills
      .addCase(fetchTrendingSkills.fulfilled, (state, action) => {
        state.trending = action.payload;
      })
      // createSkill
      .addCase(createSkill.pending, (state) => {
        state.loading = true;
      })
      .addCase(createSkill.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(createSkill.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearCurrentSkill } = skillSlice.actions;
export default skillSlice.reducer;
