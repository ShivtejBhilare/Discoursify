import { useState, useEffect } from 'react';
import { Box, Grid, Paper, Typography, Chip } from '@mui/material';
import { Users, Calendar, Video, BookOpen, ArrowRight, Award, Target } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, LineChart, Line } from 'recharts';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSession } from '../context/SessionContext';
import axios from 'axios';

const StatCard = ({ title, value, subtext, icon, color }: any) => {
    // Map descriptive color names to theme palette if possible, or use as is but handle transparency carefully
    return (
        <Paper elevation={0} sx={{ p: 3, borderRadius: 4, height: '100%', border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                <Typography color="text.secondary" variant="body2" fontWeight={600}>{title}</Typography>
                <Box sx={{ color: color }}>{icon}</Box>
            </Box>
            <Typography variant="h4" fontWeight="bold" sx={{ mb: 1, color: 'text.primary' }}>{value}</Typography>
            {subtext && <Chip label={subtext} size="small" sx={{ bgcolor: `${color}25`, color: color, fontWeight: 600, borderRadius: 1 }} />}
        </Paper>
    )
};

const ActionCard = ({ title, desc, icon, color, onClick }: any) => (
    <Paper
        elevation={0}
        onClick={onClick}
        sx={{
            p: 3,
            borderRadius: 4,
            border: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.paper',
            cursor: 'pointer',
            transition: 'all 0.2s',
            '&:hover': { transform: 'translateY(-4px)', boxShadow: '0 12px 24px rgba(0,0,0,0.05)', borderColor: color }
        }}
    >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
            <Box sx={{ p: 1.5, borderRadius: 3, bgcolor: `${color}25`, color: color }}>
                {icon}
            </Box>
            <ArrowRight size={20} color="gray" />
        </Box>
        <Typography variant="h6" fontWeight="bold" gutterBottom color="text.primary">{title}</Typography>
        <Typography variant="body2" color="text.secondary">{desc}</Typography>
    </Paper>
);

const Dashboard = () => {
    const navigate = useNavigate();
    const { userEmail } = useAuth();
    const { sessions } = useSession();
    const [stats, setStats] = useState<any>(null);
    const [recentSessions, setRecentSessions] = useState<any[]>([]);
    const [performanceData, setPerformanceData] = useState<any[]>([]);
    const [progressData, setProgressData] = useState<any[]>([]);

    useEffect(() => {
        const fetchData = async () => {
            if (!userEmail) return;

            try {
                // Fetch user reports
                const reportsRes = await axios.get(`${import.meta.env.VITE_API_URL}/reports/user/${userEmail}`);
                const reports = reportsRes.data;

                // Calculate Stats
                // Include sessions where user is participant OR host
                const meetingsJoined = sessions.filter(s =>
                    (s.participants && s.participants.some((p: any) => p.email === userEmail)) ||
                    s.hostEmail === userEmail
                ).length;

                // Calculate total hours (approximate based on session duration or 30m default)
                // Since we don't track exact duration per user yet, we'll estimate
                // const totalHours = (meetingsJoined * 0.5).toFixed(1);

                // Parse scores and detailed metrics from reports
                const scores: number[] = [];
                const clarityScores: number[] = [];
                const listeningScores: number[] = [];

                const parseMetric = (content: string, metricName: string): number => {
                    const match = content.match(new RegExp(`- ${metricName}: (High|Medium|Low)`, 'i'));
                    if (match) {
                        switch (match[1].toLowerCase()) {
                            case 'high': return 95;
                            case 'medium': return 75;
                            case 'low': return 50;
                            default: return 70;
                        }
                    }
                    return 0;
                };

                reports.forEach((r: any) => {
                    // Overall Score
                    const match = r.content.match(/\*\*Score\*\*: (\d+(\.\d+)?)\/10/);
                    if (match) scores.push(parseFloat(match[1]) * 10);

                    // Detailed Metrics
                    // const conf = parseMetric(r.content, 'Confidence');
                    // if (conf) confidenceScores.push(conf);

                    const clarity = parseMetric(r.content, 'Clarity');
                    if (clarity) clarityScores.push(clarity);

                    const listening = parseMetric(r.content, 'Listening');
                    if (listening) listeningScores.push(listening);
                });

                const calculateAvg = (arr: number[]) => arr.length > 0 ? (arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(1) : 0;

                const avgScore = calculateAvg(scores);
                const avgClarity = calculateAvg(clarityScores);
                const avgListening = calculateAvg(listeningScores);

                setStats({
                    meetingsJoined,
                    avgOverallScore: Number(avgScore) || 0,
                    avgClarity: Number(avgClarity) || Number(avgScore) || 0,
                    avgListening: Number(avgListening) || Number(avgScore) || 0
                });

                // Recent Sessions Data
                const userSessions = sessions
                    .filter(s => (s.participants && s.participants.some((p: any) => p.email === userEmail)) || s.hostEmail === userEmail)
                    .sort((a, b) => new Date(b.startTime || 0).getTime() - new Date(a.startTime || 0).getTime())
                    .slice(0, 3)
                    .map(s => {
                        const report = reports.find((r: any) => r.sessionId === s.id);
                        const scoreMatch = report?.content.match(/\*\*Score\*\*: (\d+(\.\d+)?)\/10/);
                        const score = scoreMatch ? parseFloat(scoreMatch[1]) * 10 : 0;

                        return {
                            title: s.topic,
                            date: s.startTime ? new Date(s.startTime).toLocaleDateString() : 'N/A',
                            duration: `${s.timeLimit}m`,
                            score: score || 'N/A',
                            status: s.status,
                            color: s.status === 'COMPLETED' ? 'success' : 'primary'
                        };
                    });
                setRecentSessions(userSessions);

                // Performance Chart Data (Last 5 sessions)
                const chartData = reports
                    .sort((a: any, b: any) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
                    .slice(-5)
                    .map((r: any, i: number) => {
                        const match = r.content.match(/\*\*Score\*\*: (\d+(\.\d+)?)\/10/);
                        const score = match ? parseFloat(match[1]) * 10 : 0;
                        return { name: `Session ${i + 1}`, score, confidence: score }; // Mock confidence for now
                    });
                setPerformanceData(chartData);

                // Progress Data (Mock monthly for now as we don't have long history)
                setProgressData([
                    { month: 'Jul', score: 65 },
                    { month: 'Aug', score: 72 },
                    { month: 'Sep', score: 78 },
                    { month: 'Oct', score: 85 },
                    { month: 'Nov', score: Number(avgScore) || 88 },
                ]);

            } catch (error) {
                console.error('Error fetching dashboard data:', error);
            }
        };

        fetchData();
    }, [userEmail, sessions]);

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
                    <StatCard title="Meetings Joined" value={stats?.meetingsJoined || 0} subtext="Total" icon={<Users size={20} />} color="#3b82f6" />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard title="Meetings Joined" value={stats?.meetingsJoined || 0} subtext="Total" icon={<Users size={20} />} color="#3b82f6" />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard title="Avg Score" value={`${stats?.avgOverallScore || 0}%`} subtext="Overall" icon={<Target size={20} />} color="#10b981" />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard title="Clarity Score" value={`${stats?.avgClarity || 0}%`} subtext="Communication" icon={<Award size={20} />} color="#8b5cf6" />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard title="Listening Score" value={`${stats?.avgListening || 0}%`} subtext="Engagement" icon={<Users size={20} />} color="#f59e0b" />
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
                        onClick={() => navigate('/create-session')}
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
                                    {performanceData.map((_entry, index) => (
                                        <Cell key={`cell-${index}`} fill={index === performanceData.length - 1 ? '#3b82f6' : '#e2e8f0'} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                        <Box sx={{ mt: 2, textAlign: 'center' }}>
                            <Typography variant="h4" fontWeight="bold" color="primary">{stats?.avgOverallScore || 0}%</Typography>
                            <Typography variant="body2" color="text.secondary">Average Score (Last 5 Sessions)</Typography>
                        </Box>
                    </Paper>
                </Grid>

                {/* Recent Sessions */}
                <Grid item xs={12}>
                    <Typography variant="h6" fontWeight="bold" sx={{ mb: 2 }}>Recent Sessions</Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        {recentSessions.length > 0 ? recentSessions.map((session, i) => (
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
                                    <Chip
                                        label={session.status}
                                        color={session.color as any}
                                        size="small"
                                        sx={{ borderRadius: 1 }}
                                    />
                                </Box>
                            </Paper>
                        )) : (
                            <Typography color="text.secondary" align="center">No recent sessions found.</Typography>
                        )}
                    </Box>
                </Grid>
            </Grid>
        </Box>
    );
};

export default Dashboard;
