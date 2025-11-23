import React, { useEffect, useState } from 'react';
import { Box, Grid, Paper, Typography, Chip, Button, Divider, List, ListItem, ListItemText, CircularProgress } from '@mui/material';
import { Play, Download, Share2, ThumbsUp, ThumbsDown, MessageSquare, Brain, Target } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { useSession } from '../context/SessionContext';
import axios from 'axios';

const RecordingDetails = () => {
    const { id } = useParams();
    const { sessions } = useSession();
    const [session, setSession] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchSessionDetails = async () => {
            if (!id) return;

            // First check if we have it in context
            const existingSession = sessions.find(s => s.id === id);
            if (existingSession) {
                setSession(existingSession);
                setLoading(false);
                return;
            }

            // If not, fetch from API
            try {
                const response = await axios.get(`http://localhost:8081/api/sessions/${id}`);
                setSession(response.data);
            } catch (error) {
                console.error('Error fetching session details:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchSessionDetails();
    }, [id, sessions]);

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
                <Grid item xs={12} md={8}>
                    {/* Video Player Placeholder */}
                    <Paper elevation={0} sx={{ aspectRatio: '16/9', bgcolor: 'black', borderRadius: 4, mb: 3, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                        <Box sx={{ textAlign: 'center' }}>
                            <Play size={48} fill="white" />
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
                <Grid item xs={12} md={4}>
                    <Paper elevation={0} sx={{ p: 3, borderRadius: 4, border: '1px solid', borderColor: 'divider', height: '100%', bgcolor: '#f8f9fa' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                            <Brain size={24} color="#8b5cf6" />
                            <Typography variant="h6" fontWeight="bold">AI Analysis Report</Typography>
                        </Box>

                        {/* Summary */}
                        <Box sx={{ mb: 4 }}>
                            <Typography variant="subtitle2" fontWeight="bold" gutterBottom>Executive Summary</Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ bgcolor: 'white', p: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                                {session.description || 'No summary available yet.'}
                            </Typography>
                        </Box>

                        {/* Sentiment */}
                        <Box sx={{ mb: 4 }}>
                            <Typography variant="subtitle2" fontWeight="bold" gutterBottom>Sentiment Analysis</Typography>
                            <Box sx={{ display: 'flex', gap: 1 }}>
                                <Chip icon={<ThumbsUp size={14} />} label="Positive" color="success" variant="outlined" />
                                <Chip icon={<ThumbsDown size={14} />} label="Neutral" variant="outlined" />
                            </Box>
                        </Box>

                        {/* Key Takeaways */}
                        <Box>
                            <Typography variant="subtitle2" fontWeight="bold" gutterBottom>Key Takeaways</Typography>
                            <List dense sx={{ bgcolor: 'white', borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                                <ListItem>
                                    <ListItemText primary="• Analysis pending..." primaryTypographyProps={{ variant: 'body2' }} />
                                </ListItem>
                            </List>
                        </Box>
                    </Paper>
                </Grid>
            </Grid>
        </Box>
    );
};

export default RecordingDetails;
