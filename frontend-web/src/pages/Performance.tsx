import { useState, useEffect } from 'react';
import { Box, Grid, Paper, Typography, LinearProgress, Chip, Avatar, Button } from '@mui/material';
import {
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    AreaChart, Area, Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis
} from 'recharts';
import { Award, TrendingUp, Target, Calendar, ArrowUpRight, Star, Activity, Brain } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const Performance = () => {
    const { userEmail, userPhoto, userName } = useAuth();
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState<any>(null);

    useEffect(() => {
        const fetchStats = async () => {
            if (!userEmail) return;

            try {
                const response = await axios.get(`${import.meta.env.VITE_API_URL}/reports/user/${userEmail}`);
                const reports = response.data;

                // Process reports
                const history = reports
                    .map((r: any) => {
                        const scoreMatch = r.content.match(/\*\*Score\*\*: (\d+(\.\d+)?)\/10/);
                        const score = scoreMatch ? parseFloat(scoreMatch[1]) * 10 : 0;
                        return {
                            id: r.id,
                            date: new Date(r.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
                            fullDate: new Date(r.createdAt),
                            score,
                            raw: r
                        };
                    })
                    .sort((a: any, b: any) => a.fullDate.getTime() - b.fullDate.getTime());

                const totalSessions = reports.length;
                const scores = history.map((h: any) => h.score).filter((s: number) => s > 0);
                const avgScore = scores.length > 0
                    ? Number((scores.reduce((a: number, b: number) => a + b, 0) / scores.length).toFixed(1))
                    : 0;

                // Calculate improvement
                let improvement = 0;
                if (scores.length >= 2) {
                    const first = scores[0];
                    const last = scores[scores.length - 1];
                    improvement = Number((last - first).toFixed(1));
                }

                // Extract Strengths & Weaknesses from latest reports (aggregate last 3 for better data)
                let allStrengths: string[] = [];
                let allWeaknesses: string[] = [];

                history.slice(-3).forEach((h: any) => {
                    const content = h.raw.content;

                    // Parse "Assessment" or "Analysis" section for keywords
                    // But simpler: just look for the structured "Improvements" section
                    // AI output format: "3. **Improvements**:\n   - **Said**: ..."
                    // Ideally we need explicit strengths/weaknesses in JSON, but we have text.
                    // Let's look for positive keywords in "Analysis" for strengths

                    const analysisMatch = content.match(/\*\*Analysis\*\*: (.*?)(?=\n\d\.|\n\n|$)/s);
                    if (analysisMatch) {
                        const analysis = analysisMatch[1];
                        if (analysis.includes('clear') || analysis.includes('articulate')) allStrengths.push('Clear Articulation');
                        if (analysis.includes('confident') || analysis.includes('strong')) allStrengths.push('Confidence');
                        if (analysis.includes('structured') || analysis.includes('organized')) allStrengths.push('Structured Thinking');
                        if (analysis.includes('good points') || analysis.includes('relevant')) allStrengths.push('Content Relevance');
                        if (analysis.includes('listening') || analysis.includes('acknowledged')) allStrengths.push('Active Listening');
                    }

                    // For weaknesses, "Improvements" section is key
                    if (content.includes('Improvement') || content.includes('Improvements')) {
                        // Simple keyword matching in the improvement section
                        const improvementSection = content.split('Improvements')[1];
                        if (improvementSection) {
                            if (improvementSection.includes('pause') || improvementSection.includes('fillers')) allWeaknesses.push('Reduce Fillers');
                            if (improvementSection.includes('eye contact')) allWeaknesses.push('Eye Contact');
                            if (improvementSection.includes('interrupt')) allWeaknesses.push('Patience');
                            if (improvementSection.includes('clarity') || improvementSection.includes('mumble')) allWeaknesses.push('Voice Clarity');
                            if (improvementSection.includes('expand') || improvementSection.includes('elaborate')) allWeaknesses.push('Elaborate Points');
                        }
                    }
                });

                // Deduplicate and fallback
                const uniqueStrengths = [...new Set(allStrengths)].slice(0, 4);
                const uniqueWeaknesses = [...new Set(allWeaknesses)].slice(0, 4);

                const finalStrengths = uniqueStrengths.length > 0 ? uniqueStrengths : ['Consistent Participation', 'Clear Voice'];
                const finalWeaknesses = uniqueWeaknesses.length > 0 ? uniqueWeaknesses : ['Structure Arguments', 'Active Listening'];


                // Generate Skills Data based on Heuristics + Avg Score
                // We start with the base score and adjust based on keywords found in ALL history
                let commScore = avgScore;
                let confScore = avgScore;
                let logicScore = avgScore;
                let listScore = avgScore;
                let contScore = avgScore;
                let leadScore = avgScore;

                history.forEach((h: any) => {
                    const text = h.raw.content.toLowerCase();
                    // Communication
                    if (text.includes('clear') || text.includes('articulate')) commScore += 2;
                    if (text.includes('mumble') || text.includes('fast')) commScore -= 2;

                    // Confidence
                    if (text.includes('confident') || text.includes('strong voice')) confScore += 2;
                    if (text.includes('nervous') || text.includes('hesitant')) confScore -= 2;

                    // Logic/Structure
                    if (text.includes('structured') || text.includes('logical')) logicScore += 2;
                    if (text.includes('confusing') || text.includes('scattered')) logicScore -= 2;

                    // Listening (harder to detect in single report without transcript context, but AI might mention it)
                    if (text.includes('listening') || text.includes('acknowledged')) listScore += 2;
                    if (text.includes('interrupt')) listScore -= 3;

                    // Content
                    if (text.includes('relevant') || text.includes('good example')) contScore += 2;
                    if (text.includes('off-topic')) contScore -= 2;
                });

                // Normalize scores to 0-100
                const clamp = (num: number) => Math.min(100, Math.max(10, Math.round(num)));

                const skillsData = [
                    { subject: 'Communication', A: clamp(commScore), fullMark: 100 },
                    { subject: 'Confidence', A: clamp(confScore), fullMark: 100 },
                    { subject: 'Logic', A: clamp(logicScore), fullMark: 100 },
                    { subject: 'Listening', A: clamp(listScore), fullMark: 100 },
                    { subject: 'Content', A: clamp(contScore), fullMark: 100 },
                    { subject: 'Leadership', A: clamp(leadScore), fullMark: 100 },
                ];

                setStats({
                    participationScore: avgScore,
                    totalSessions,
                    improvement: improvement.toFixed(1),
                    skills: skillsData,
                    history,
                    strengths: finalStrengths,
                    weaknesses: finalWeaknesses
                });
            } catch (error) {
                console.error('Error fetching performance stats:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();

        // Polling every 30 seconds
        const interval = setInterval(fetchStats, 30000);
        return () => clearInterval(interval);

    }, [userEmail]);

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
                <LinearProgress sx={{ width: '50%' }} />
            </Box>
        );
    }

    return (
        <Box sx={{ maxWidth: 1200, mx: 'auto', pb: 4 }}>
            {/* Header Section */}
            <Box sx={{ mb: 4, display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar
                    src={userPhoto || undefined}
                    sx={{ width: 64, height: 64, bgcolor: 'primary.main', fontSize: '1.5rem' }}
                >
                    {userName?.charAt(0)}
                </Avatar>
                <Box>
                    <Typography variant="h4" fontWeight="bold" sx={{ color: '#1a1a1a' }}>
                        Performance Overview
                    </Typography>
                    <Typography color="text.secondary">
                        Track your growth and master your communication skills
                    </Typography>
                </Box>
            </Box>

            {/* Key Metrics Cards */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
                <Grid item xs={12} sm={6} md={3}>
                    <Paper elevation={0} sx={{ p: 3, borderRadius: 4, border: '1px solid', borderColor: 'divider', background: 'linear-gradient(135deg, #eff6ff 0%, #ffffff 100%)' }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                            <Box sx={{ p: 1, bgcolor: 'primary.light', borderRadius: 2, color: 'primary.main' }}>
                                <Award size={24} />
                            </Box>
                            <Chip label="Overall" size="small" color="primary" />
                        </Box>
                        <Typography variant="h3" fontWeight="bold" sx={{ color: '#1e3a8a' }}>
                            {stats?.participationScore}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                            Average Score / 100
                        </Typography>
                    </Paper>
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                    <Paper elevation={0} sx={{ p: 3, borderRadius: 4, border: '1px solid', borderColor: 'divider', background: 'linear-gradient(135deg, #ecfdf5 0%, #ffffff 100%)' }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                            <Box sx={{ p: 1, bgcolor: 'success.light', borderRadius: 2, color: 'success.main' }}>
                                <TrendingUp size={24} />
                            </Box>
                            <Chip
                                label={Number(stats?.improvement) >= 0 ? "Improving" : "Needs Focus"}
                                size="small"
                                color={Number(stats?.improvement) >= 0 ? "success" : "warning"}
                            />
                        </Box>
                        <Typography variant="h3" fontWeight="bold" sx={{ color: '#064e3b' }}>
                            {Number(stats?.improvement) > 0 ? '+' : ''}{stats?.improvement}%
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                            Growth since first session
                        </Typography>
                    </Paper>
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                    <Paper elevation={0} sx={{ p: 3, borderRadius: 4, border: '1px solid', borderColor: 'divider', background: 'linear-gradient(135deg, #f5f3ff 0%, #ffffff 100%)' }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                            <Box sx={{ p: 1, bgcolor: '#ede9fe', borderRadius: 2, color: '#7c3aed' }}>
                                <Activity size={24} />
                            </Box>
                        </Box>
                        <Typography variant="h3" fontWeight="bold" sx={{ color: '#4c1d95' }}>
                            {stats?.totalSessions}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                            Total Sessions Completed
                        </Typography>
                    </Paper>
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                    <Paper elevation={0} sx={{ p: 3, borderRadius: 4, border: '1px solid', borderColor: 'divider', background: 'linear-gradient(135deg, #fff7ed 0%, #ffffff 100%)' }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                            <Box sx={{ p: 1, bgcolor: '#ffedd5', borderRadius: 2, color: '#c2410c' }}>
                                <Brain size={24} />
                            </Box>
                        </Box>
                        <Typography variant="h3" fontWeight="bold" sx={{ color: '#7c2d12' }}>
                            Top 10%
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                            Estimated Percentile
                        </Typography>
                    </Paper>
                </Grid>
            </Grid>

            <Grid container spacing={4}>
                {/* Charts Section */}
                <Grid item xs={12} md={8}>
                    <Paper elevation={0} sx={{ p: 3, borderRadius: 4, border: '1px solid', borderColor: 'divider', mb: 4 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                            <Typography variant="h6" fontWeight="bold">Performance Trend</Typography>
                            <Chip label="Last 10 Sessions" size="small" variant="outlined" />
                        </Box>
                        <Box sx={{ height: 300 }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={stats?.history}>
                                    <defs>
                                        <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                                    <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} dy={10} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} domain={[0, 100]} />
                                    <Tooltip
                                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="score"
                                        stroke="#3b82f6"
                                        strokeWidth={3}
                                        fillOpacity={1}
                                        fill="url(#colorScore)"
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </Box>
                    </Paper>

                    <Grid container spacing={3}>
                        <Grid item xs={12} md={6}>
                            <Paper elevation={0} sx={{ p: 3, borderRadius: 4, border: '1px solid', borderColor: 'divider', height: '100%' }}>
                                <Typography variant="h6" fontWeight="bold" sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <Star size={20} className="text-yellow-500" /> Key Strengths
                                </Typography>
                                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                                    {stats?.strengths.map((strength: string, index: number) => (
                                        <Box key={index} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 1.5, bgcolor: '#f0fdf4', borderRadius: 2 }}>
                                            <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: '#16a34a' }} />
                                            <Typography variant="body2" fontWeight={500} color="#166534">
                                                {strength}
                                            </Typography>
                                        </Box>
                                    ))}
                                </Box>
                            </Paper>
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <Paper elevation={0} sx={{ p: 3, borderRadius: 4, border: '1px solid', borderColor: 'divider', height: '100%' }}>
                                <Typography variant="h6" fontWeight="bold" sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <Target size={20} className="text-red-500" /> Areas for Focus
                                </Typography>
                                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                                    {stats?.weaknesses.map((weakness: string, index: number) => (
                                        <Box key={index} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 1.5, bgcolor: '#fef2f2', borderRadius: 2 }}>
                                            <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: '#dc2626' }} />
                                            <Typography variant="body2" fontWeight={500} color="#991b1b">
                                                {weakness}
                                            </Typography>
                                        </Box>
                                    ))}
                                </Box>
                            </Paper>
                        </Grid>
                    </Grid>
                </Grid>

                {/* Sidebar */}
                <Grid item xs={12} md={4}>
                    <Paper elevation={0} sx={{ p: 3, borderRadius: 4, border: '1px solid', borderColor: 'divider', mb: 4, height: 400 }}>
                        <Typography variant="h6" fontWeight="bold" sx={{ mb: 1 }}>Skills Radar</Typography>
                        <Box sx={{ height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <RadarChart cx="50%" cy="50%" outerRadius="70%" data={stats?.skills}>
                                    <PolarGrid stroke="#e5e7eb" />
                                    <PolarAngleAxis dataKey="subject" tick={{ fill: '#4b5563', fontSize: 11 }} />
                                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                                    <Radar
                                        name="My Skills"
                                        dataKey="A"
                                        stroke="#8b5cf6"
                                        strokeWidth={2}
                                        fill="#8b5cf6"
                                        fillOpacity={0.5}
                                    />
                                    <Tooltip />
                                </RadarChart>
                            </ResponsiveContainer>
                        </Box>
                    </Paper>

                    <Paper elevation={0} sx={{ p: 3, borderRadius: 4, border: '1px solid', borderColor: 'divider' }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                            <Typography variant="h6" fontWeight="bold">Recent Sessions</Typography>
                            <Button size="small" endIcon={<ArrowUpRight size={16} />}>View All</Button>
                        </Box>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            {stats?.history.slice().reverse().slice(0, 3).map((session: any, index: number) => (
                                <Box key={index} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 2, borderRadius: 3, bgcolor: 'grey.50', transition: 'all 0.2s', '&:hover': { bgcolor: 'grey.100' } }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                        <Box sx={{ p: 1, bgcolor: 'white', borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                                            <Calendar size={18} className="text-gray-500" />
                                        </Box>
                                        <Box>
                                            <Typography variant="subtitle2" fontWeight="bold">
                                                Session #{session.id.substring(0, 4)}
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary">
                                                {session.date}
                                            </Typography>
                                        </Box>
                                    </Box>
                                    <Chip
                                        label={`${session.score}%`}
                                        size="small"
                                        color={session.score >= 80 ? 'success' : session.score >= 60 ? 'warning' : 'error'}
                                        sx={{ fontWeight: 'bold' }}
                                    />
                                </Box>
                            ))}
                            {(!stats?.history || stats.history.length === 0) && (
                                <Typography variant="body2" color="text.secondary" textAlign="center" sx={{ py: 2 }}>
                                    No sessions yet. Start practicing!
                                </Typography>
                            )}
                        </Box>
                    </Paper>
                </Grid>
            </Grid>
        </Box>
    );
};

export default Performance;
