import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

// Attach token from localStorage on every request
api.interceptors.request.use((config) => {
  try {
    const storage = JSON.parse(localStorage.getItem('wtc-auth-storage') || '{}');
    const token = storage?.state?.token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch (_) {}
  return config;
});

// Auth
export const registerUser = (data) => api.post('/auth/register', data);
export const loginUser = (data) => api.post('/auth/login', data);
export const getMe = () => api.get('/auth/me');

// Questions
export const getQuestions = () => api.get('/questions');
export const getTopics = () => api.get('/questions/topics');

// Progress
export const getMyProgress = () => api.get('/progress');
export const solveQuestion = (questionId) => api.post('/progress/solve', { questionId });
export const unsolveQuestion = (questionId) => api.delete(`/progress/solve/${questionId}`);

// Leaderboard
export const getLeaderboard = () => api.get('/leaderboard');
export const getFriendsLeaderboard = () => api.get('/leaderboard/friends');

// Analytics
export const getAnalytics = () => api.get('/analytics');

// Notes
export const getNote = (questionId) => api.get(`/notes/${questionId}`);
export const saveNote = (questionId, data) => api.put(`/notes/${questionId}`, data);

// Friends
export const getFriends = () => api.get('/friends');
export const searchUsers = (q) => api.get(`/friends/search?q=${q}`);
export const sendFriendRequest = (targetId) => api.post(`/friends/request/${targetId}`);
export const acceptFriendRequest = (requesterId) => api.post(`/friends/accept/${requesterId}`);
export const declineFriendRequest = (requesterId) => api.delete(`/friends/request/${requesterId}`);
export const removeFriend = (friendId) => api.delete(`/friends/${friendId}`);

// AI
export const getHint = (data) => api.post('/ai/hint', data);
export const reviewResume = (data) => api.post('/ai/review-resume', data);
export const jobMatch = (data) => api.post('/ai/job-match', data);
export const generateInterviewPlan = (data) => api.post('/ai/interview-prep', data);

// Challenge
export const getRandomChallenge = () => api.get('/progress/challenge-random');
export const solveChallengeQuestion = (data) => api.post('/progress/challenge-solve', data);

// Resume upload
export const uploadResume = (formData) =>
  api.post('/resume/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

// Resume text extraction (no AI — for job matching)
export const extractResumeText = (formData) =>
  api.post('/resume/extract-text', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

export default api;
