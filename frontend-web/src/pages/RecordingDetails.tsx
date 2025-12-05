import { useEffect, useState } from 'react';
import { Box, Grid, Paper, Typography, Chip, Button, List, ListItem, CircularProgress } from '@mui/material';
import { PlayCircle, Download, Share2, MessageSquare, Brain } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { useSession } from '../context/SessionContext';
import axios from 'axios';

const RecordingDetails = () => {
    const { id } = useParams();
    const { sessions } = useSession();
    const [session, setSession] = useState<any>(null);
    const [report, setReport] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [userEmail] = useState<string | null>(localStorage.getItem('user_email')); // Assuming email is stored

    useEffect(() => {
        const fetchData = async () => {
            if (!id) return;

            try {
                // Fetch Session Details
                let currentSession = sessions.find(s => s.id === id);
                if (!currentSession) {
                    const sessionRes = await axios.get(`${import.meta.env.VITE_API_URL}/sessions/${id}`);
                    currentSession = sessionRes.data;
                }
                setSession(currentSession);

                // Fetch Report
                // Ideally, we fetch the report for the logged-in user
                // For demo, if no userEmail, maybe fetch the first available report or summary
                if (userEmail) {
                    const reportRes = await axios.get(`${import.meta.env.VITE_API_URL}/reports/session/${id}/user/${userEmail}`);
                    setReport(reportRes.data);
                } else {
                    // Fallback: Try to get session summary
                    const reportsRes = await axios.get(`${import.meta.env.VITE_API_URL}/reports/session/${id}`);
                    const summary = reportsRes.data.find((r: any) => r.userEmail === 'SESSION_SUMMARY');
                    if (summary) setReport(summary);
                }

            } catch (error) {
                console.error('Error fetching data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [id, sessions, userEmail]);

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}>
                <CircularProgress />
            </Box>
        );
    }

    if (!session) {
        return (
            <Box sx={{ p: 4, textAlign: 'center' }}>
                <Typography variant="h6">Recording not found</Typography>
            </Box>
        );
    }

    // Helper to parse the AI markdown report
    const parseReport = (content: string) => {
        if (!content) return null;

        // Simple parsing logic (can be improved with regex)
        const scoreMatch = content.match(/\*\*Score\*\*:\s*(\d+)\/10/);
        const score = scoreMatch ? scoreMatch[1] : 'N/A';

        const analysisMatch = content.match(/\*\*Analysis\*\*:\s*([\s\S]*?)(?=\d+\.\s\*\*Improvements\*\*)/);
        const analysis = analysisMatch ? analysisMatch[1].trim() : '';

        // Extract improvements
        const improvementsSection = content.split('**Improvements**:')[1]?.split('**Key Metrics**:')[0];
        const improvements = improvementsSection ? improvementsSection.split('- **Said**:').slice(1).map(item => {
            const parts = item.split('- **Should have said**:');
            const said = parts[0].replace(/"/g, '').trim();
            const rest = parts[1]?.split('- **Reason**:');
            const should = rest?.[0]?.replace(/"/g, '').trim();
            const reason = rest?.[1]?.trim();
            return { said, should, reason };
        }) : [];

        return { score, analysis, improvements };
    };

    const parsedReport = report ? parseReport(report.content) : null;

    return (
        <Box>
            <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                    <Typography variant="h5" fontWeight="bold">{session.topic}</Typography>
                    <Typography variant="body2" color="text.secondary">
                        Recorded on {session.startTime ? new Date(session.startTime).toLocaleDateString() : 'N/A'} • {session.timeLimit} mins
                    </Typography>
                </Box>
                <Box sx={{ display: 'flex', gap: 2 }}>
                    <Button variant="outlined" startIcon={<Share2 size={18} />}>Share</Button>
                    <Button variant="outlined" startIcon={<Download size={18} />}>Download Report</Button>
                </Box>
            </Box>

            <Grid container spacing={3}>
                {/* Left Column: Video & Transcript */}
                <Grid item xs={12} md={7}>
                    {/* Video Player Placeholder */}
                    <Paper elevation={0} sx={{ aspectRatio: '16/9', bgcolor: 'black', borderRadius: 4, mb: 3, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                        <Box sx={{ textAlign: 'center' }}>
                            <PlayCircle size={48} fill="white" />
                            <Typography sx={{ mt: 2 }}>Play Recording</Typography>
                        </Box>
                    </Paper>

                    {/* Transcript */}
                    <Paper elevation={0} sx={{ p: 3, borderRadius: 4, border: '1px solid', borderColor: 'divider' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                            <MessageSquare size={20} />
                            <Typography variant="h6" fontWeight="bold">Full Transcript</Typography>
                        </Box>
                        <Box sx={{ maxHeight: 400, overflowY: 'auto', pr: 2 }}>
                            {session.transcript && session.transcript.length > 0 ? (
                                session.transcript.map((text: string, i: number) => (
                                    <Box key={i} sx={{ mb: 2, p: 2, bgcolor: 'grey.50', borderRadius: 2 }}>
                                        <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                                            {text}
                                        </Typography>
                                    </Box>
                                ))
                            ) : (
                                <Typography color="text.secondary" align="center" sx={{ py: 4 }}>
                                    No transcript available for this session.
                                </Typography>
                            )}
                        </Box>
                    </Paper>
                </Grid>

                {/* Right Column: AI Report */}
                <Grid item xs={12} md={5}>
                    <Paper elevation={0} sx={{ p: 3, borderRadius: 4, border: '1px solid', borderColor: 'divider', height: '100%', bgcolor: '#f8f9fa' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                            <Brain size={24} color="#8b5cf6" />
                            <Typography variant="h6" fontWeight="bold">AI Analysis Report</Typography>
                            {parsedReport && (
                                <Chip label={`Score: ${parsedReport.score}/10`} color={Number(parsedReport.score) > 7 ? 'success' : 'warning'} sx={{ ml: 'auto', fontWeight: 'bold' }} />
                            )}
                        </Box>

                        {parsedReport ? (
                            <>
                                {/* Analysis */}
                                <Box sx={{ mb: 4 }}>
                                    <Typography variant="subtitle2" fontWeight="bold" gutterBottom>Analysis</Typography>
                                    <Typography variant="body2" color="text.secondary" sx={{ bgcolor: 'white', p: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                                        {parsedReport.analysis}
                                    </Typography>
                                </Box>

                                {/* Improvements */}
                                <Box>
                                    <Typography variant="subtitle2" fontWeight="bold" gutterBottom>Improvements (Said vs. Should have said)</Typography>
                                    <List dense sx={{ bgcolor: 'white', borderRadius: 2, border: '1px solid', borderColor: 'divider', p: 0 }}>
                                        {parsedReport.improvements.map((item: any, index: number) => (
                                            <ListItem key={index} sx={{ flexDirection: 'column', alignItems: 'flex-start', borderBottom: index < parsedReport.improvements.length - 1 ? '1px solid #eee' : 'none', p: 2 }}>
                                                <Typography variant="caption" color="error" fontWeight="bold">❌ You Said:</Typography>
                                                <Typography variant="body2" sx={{ mb: 1, fontStyle: 'italic' }}>"{item.said}"</Typography>

                                                <Typography variant="caption" color="success" fontWeight="bold">✅ Better:</Typography>
                                                <Typography variant="body2" sx={{ mb: 1, fontWeight: 'medium' }}>"{item.should}"</Typography>

                                                <Typography variant="caption" color="text.secondary">💡 Reason: {item.reason}</Typography>
                                            </ListItem>
                                        ))}
                                    </List>
                                </Box>
                            </>
                        ) : (
                            <Box sx={{ textAlign: 'center', py: 4 }}>
                                <Typography color="text.secondary">Report not generated yet or unavailable.</Typography>
                            </Box>
                        )}
                    </Paper>
                </Grid>
            </Grid>
        </Box>
    );
};

export default RecordingDetails;
