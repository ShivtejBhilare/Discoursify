import React from 'react';
import { Box, Grid, Paper, Typography, Button, Chip, LinearProgress } from '@mui/material';
import { Users, Calendar, Video, BookOpen, ArrowRight, TrendingUp, Award, Target, Clock, MessageSquare } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, LineChart, Line } from 'recharts';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const performanceData = [
    { name: 'Session 1', score: 85, confidence: 90 },
    { name: 'Session 2', score: 65, confidence: 70 },
    { name: 'Session 3', score: 92, confidence: 88 },
    { name: 'Session 4', score: 78, confidence: 82 },
    { name: 'Session 5', score: 88, confidence: 95 },
];

const progressData = [
    { month: 'Jul', score: 65 },
    { month: 'Aug', score: 72 },
    { month: 'Sep', score: 78 },
    { month: 'Oct', score: 85 },
    { month: 'Nov', score: 88 },
];

const StatCard = ({ title, value, subtext, icon, color }: any) => (
    <Paper elevation={0} sx={{ p: 3, borderRadius: 4, height: '100%', border: '1px solid', borderColor: 'divider' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
            <Typography color="text.secondary" variant="body2" fontWeight={600}>{title}</Typography>
            <Box sx={{ color: color }}>{icon}</Box>
        </Box>
        <Typography variant="h4" fontWeight="bold" sx={{ mb: 1 }}>{value}</Typography>
        {subtext && <Chip label={subtext} size="small" sx={{ bgcolor: `${color}15`, color: color, fontWeight: 600, borderRadius: 1 }} />}
    </Paper>
);

const ActionCard = ({ title, desc, icon, color, onClick }: any) => (
    <Paper
        elevation={0}
        onClick={onClick}
        sx={{
            p: 3,
            borderRadius: 4,
            border: '1px solid',
            borderColor: 'divider',
            cursor: 'pointer',
            transition: 'all 0.2s',
            '&:hover': { transform: 'translateY(-4px)', boxShadow: '0 12px 24px rgba(0,0,0,0.05)', borderColor: color }
        }}
    >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
            <Box sx={{ p: 1.5, borderRadius: 3, bgcolor: `${color}15`, color: color }}>
                {icon}
            </Box>
            <ArrowRight size={20} color="#ccc" />
        </Box>
        <Typography variant="h6" fontWeight="bold" gutterBottom>{title}</Typography>
        <Typography variant="body2" color="text.secondary">{desc}</Typography>
    </Paper>
);

const Dashboard = () => {
    const navigate = useNavigate();
    const { userEmail } = useAuth();

    return (
        <Box>
            <Box sx={{ mb: 4 }}>
                <Typography variant="h4" fontWeight="bold" gutterBottom>
                    Welcome back, {userEmail?.split('@')[0] || 'User'}! 👋
                </Typography>
                <Typography color="text.secondary">
                    Ready to improve your group discussion skills today?
                </Typography>
            </Box>

            {/* Stats Row */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard title="Meetings Joined" value="12" subtext="+3 this month" icon={<Users size={20} />} color="#3b82f6" />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard title="Avg Confidence" value="87.4%" subtext="+2.4%" icon={<Target size={20} />} color="#10b981" />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard title="Participation Score" value="92.9%" subtext="High" icon={<Award size={20} />} color="#8b5cf6" />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard title="Total Hours" value="18.5h" subtext="This month" icon={<Clock size={20} />} color="#f59e0b" />
                </Grid>
            </Grid>

            {/* Quick Actions */}
            <Typography variant="h6" fontWeight="bold" sx={{ mb: 2 }}>Quick Actions</Typography>
            <Grid container spacing={3} sx={{ mb: 4 }}>
                <Grid item xs={12} sm={6} md={3}>
                    <ActionCard
                        title="Join Public Session"
                        desc="Jump into an ongoing discussion"
                        icon={<Users size={24} />}
                        color="#3b82f6"
                        onClick={() => navigate('/join')}
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <ActionCard
                        title="Schedule Session"
                        desc="Plan your next discussion"
                        icon={<Calendar size={24} />}
                        color="#10b981"
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <ActionCard
                        title="View Recordings"
                        desc="Review past sessions with AI summaries"
                        icon={<Video size={24} />}
                        color="#8b5cf6"
                        onClick={() => navigate('/recordings')}
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <ActionCard
                        title="Knowledge Hub"
                        desc="Read latest articles and tips"
                        icon={<BookOpen size={24} />}
                        color="#f59e0b"
                        onClick={() => navigate('/content')}
                    />
                </Grid>
            </Grid>

            <Grid container spacing={3}>
                {/* Progress Over Time */}
                <Grid item xs={12} md={7}>
                    <Typography variant="h6" fontWeight="bold" sx={{ mb: 2 }}>Your Progress Over Time</Typography>
                    <Paper elevation={0} sx={{ p: 3, borderRadius: 4, border: '1px solid', borderColor: 'divider', height: 320 }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={progressData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="month" />
                                <YAxis />
                                <Tooltip
                                    contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                                />
                                <Line type="monotone" dataKey="score" stroke="#3b82f6" strokeWidth={3} dot={{ fill: '#3b82f6', r: 5 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </Paper>
                </Grid>

                {/* Recent Performance */}
                <Grid item xs={12} md={5}>
                    <Typography variant="h6" fontWeight="bold" sx={{ mb: 2 }}>Recent Performance</Typography>
                    <Paper elevation={0} sx={{ p: 3, borderRadius: 4, border: '1px solid', borderColor: 'divider', height: 320 }}>
                        <ResponsiveContainer width="100%" height="80%">
                            <BarChart data={performanceData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="name" hide />
                                <YAxis hide />
                                <Tooltip
                                    contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                                    cursor={{ fill: 'transparent' }}
                                />
                                <Bar dataKey="score" fill="#3b82f6" radius={[4, 4, 0, 0]}>
                                    {performanceData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={index === 4 ? '#3b82f6' : '#e2e8f0'} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                        <Box sx={{ mt: 2, textAlign: 'center' }}>
                            <Typography variant="h4" fontWeight="bold" color="primary">88%</Typography>
                            <Typography variant="body2" color="text.secondary">Average Score (Last 5 Sessions)</Typography>
                        </Box>
                    </Paper>
                </Grid>

                {/* Recent Sessions */}
                <Grid item xs={12}>
                    <Typography variant="h6" fontWeight="bold" sx={{ mb: 2 }}>Recent Sessions</Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        {[
                            { title: 'The Impact of AI on Employment', date: 'Nov 22, 2025', duration: '45m', score: 92, status: 'Completed', color: 'success' },
                            { title: 'Future of Remote Work', date: 'Nov 20, 2025', duration: '30m', score: 85, status: 'Completed', color: 'success' },
                            { title: 'Social Media Ethics', date: 'Nov 18, 2025', duration: '38m', score: 88, status: 'Analyzed', color: 'primary' },
                        ].map((session, i) => (
                            <Paper key={i} elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Box sx={{ flex: 1 }}>
                                    <Typography fontWeight="600" variant="subtitle1">{session.title}</Typography>
                                    <Box sx={{ display: 'flex', gap: 2, mt: 0.5 }}>
                                        <Typography variant="caption" color="text.secondary">{session.date}</Typography>
                                        <Typography variant="caption" color="text.secondary">• {session.duration}</Typography>
                                    </Box>
                                </Box>
                                <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                                    <Box sx={{ textAlign: 'center', minWidth: 80 }}>
                                        <Typography variant="h6" fontWeight="bold" color="primary">{session.score}%</Typography>
                                        <Typography variant="caption" color="text.secondary">Score</Typography>
                                    </Box>
                                    <Chip label={session.status} color={session.color as any} size="small" variant="outlined" />
                                </Box>
                            </Paper>
                        ))}
                    </Box>
                </Grid>
            </Grid>
        </Box>
    );
};

export default Dashboard;
