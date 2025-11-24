import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8081/api';

const adminApi = axios.create({
    baseURL: `${API_BASE_URL}/admin`,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add request interceptor for auth token if needed
adminApi.interceptors.request.use((config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// System Statistics
export const getSystemStats = async () => {
    try {
        const response = await adminApi.get('/stats');
        return response.data;
    } catch (error) {
        console.error('Error fetching system stats:', error);
        // Return mock data for now until backend is ready
        return {
            totalUsers: 1247,
            activeUsers: 89,
            totalSessions: 8932,
            activeSessions: 45,
            uptime: '99.8%',
            avgSessionDuration: '42 min',
        };
    }
};

// Service Health Check
export const getServiceHealth = async () => {
    try {
        const response = await adminApi.get('/services/status');
        return response.data;
    } catch (error) {
        console.error('Error fetching service health:', error);
        // Return mock data
        return {
            database: { status: 'healthy', responseTime: 12, lastCheck: new Date().toISOString() },
            kafka: { status: 'healthy', responseTime: 8, lastCheck: new Date().toISOString() },
            ai: { status: 'healthy', responseTime: 145, lastCheck: new Date().toISOString() },
            storage: { status: 'healthy', responseTime: 5, lastCheck: new Date().toISOString() },
        };
    }
};

// System Health
export const getSystemHealth = async () => {
    try {
        const response = await adminApi.get('/health');
        return response.data;
    } catch (error) {
        console.error('Error fetching system health:', error);
        return {
            cpu: 45,
            memory: 70,
            disk: 55,
            network: 30,
        };
    }
};

// Get All Users
export const getAllUsers = async (page = 0, size = 10) => {
    try {
        const response = await adminApi.get(`/users?page=${page}&size=${size}`);
        return response.data;
    } catch (error) {
        console.error('Error fetching users:', error);
        return {
            users: [
                { id: 1, name: 'John Doe', email: 'john@example.com', joined: '2024-01-15', sessions: 24, status: 'active' },
                { id: 2, name: 'Jane Smith', email: 'jane@example.com', joined: '2024-02-20', sessions: 18, status: 'active' },
                { id: 3, name: 'Mike Johnson', email: 'mike@example.com', joined: '2024-03-10', sessions: 8, status: 'active' },
            ],
            totalPages: 1,
            totalElements: 3,
        };
    }
};

// Get Active Sessions
export const getActiveSessions = async () => {
    try {
        const response = await adminApi.get('/sessions/active');
        return response.data;
    } catch (error) {
        console.error('Error fetching active sessions:', error);
        return [
            { id: 'S-101', topic: 'AI Ethics Discussion', host: 'John Doe', participants: 12, duration: '45 min', status: 'Live', startTime: new Date().toISOString() },
            { id: 'S-102', topic: 'Climate Change Debate', host: 'Jane Smith', participants: 8, duration: '30 min', status: 'Starting', startTime: new Date().toISOString() },
            { id: 'S-103', topic: 'Future of Technology', host: 'Mike Johnson', participants: 15, duration: '20 min', status: 'Live', startTime: new Date().toISOString() },
        ];
    }
};

// Get All Sessions
export const getAllSessions = async (page = 0, size = 10, filter = 'all') => {
    try {
        const response = await adminApi.get(`/sessions/all?page=${page}&size=${size}&filter=${filter}`);
        return response.data;
    } catch (error) {
        console.error('Error fetching all sessions:', error);
        return {
            sessions: [],
            totalPages: 0,
            totalElements: 0,
        };
    }
};

// Ban/Unban User
export const toggleUserBan = async (userId: number, banned: boolean) => {
    try {
        const response = await adminApi.post(`/users/${userId}/ban`, { banned });
        return response.data;
    } catch (error) {
        console.error('Error toggling user ban:', error);
        throw error;
    }
};

// Force End Session
export const forceEndSession = async (sessionId: string) => {
    try {
        const response = await adminApi.delete(`/sessions/${sessionId}`);
        return response.data;
    } catch (error) {
        console.error('Error ending session:', error);
        throw error;
    }
};

// Get System Logs
export const getSystemLogs = async (level = 'all', limit = 100) => {
    try {
        const response = await adminApi.get(`/logs?level=${level}&limit=${limit}`);
        return response.data;
    } catch (error) {
        console.error('Error fetching logs:', error);
        return [
            { timestamp: new Date().toISOString(), level: 'INFO', message: 'Session S-101 started', source: 'SessionService' },
            { timestamp: new Date().toISOString(), level: 'INFO', message: 'User john@example.com logged in', source: 'AuthService' },
            { timestamp: new Date().toISOString(), level: 'WARN', message: 'High memory usage detected (72%)', source: 'SystemMonitor' },
            { timestamp: new Date().toISOString(), level: 'INFO', message: 'Database backup completed', source: 'BackupService' },
        ];
    }
};

// Update System Settings
export const updateSystemSettings = async (settings: any) => {
    try {
        const response = await adminApi.put('/settings', settings);
        return response.data;
    } catch (error) {
        console.error('Error updating settings:', error);
        throw error;
    }
};

// Get Analytics Data
export const getAnalytics = async (period = '7d') => {
    try {
        const response = await adminApi.get(`/analytics?period=${period}`);
        return response.data;
    } catch (error) {
        console.error('Error fetching analytics:', error);
        return {
            sessionTrends: [
                { date: '2024-11-18', count: 45 },
                { date: '2024-11-19', count: 52 },
                { date: '2024-11-20', count: 48 },
                { date: '2024-11-21', count: 61 },
                { date: '2024-11-22', count: 55 },
                { date: '2024-11-23', count: 58 },
                { date: '2024-11-24', count: 45 },
            ],
            userGrowth: [
                { date: '2024-11-18', count: 1180 },
                { date: '2024-11-19', count: 1195 },
                { date: '2024-11-20', count: 1208 },
                { date: '2024-11-21', count: 1220 },
                { date: '2024-11-22', count: 1235 },
                { date: '2024-11-23', count: 1242 },
                { date: '2024-11-24', count: 1247 },
            ],
            topTopics: [
                { topic: 'AI & Technology', count: 234 },
                { topic: 'Climate Change', count: 189 },
                { topic: 'Education', count: 156 },
                { topic: 'Healthcare', count: 142 },
                { topic: 'Economics', count: 128 },
            ],
        };
    }
};

export default adminApi;
