import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Box, Grid, Paper, Typography, Button, IconButton, Snackbar, Alert, Dialog, DialogTitle, DialogContent, DialogActions, List, ListItem, ListItemText, ListItemAvatar, Avatar, Chip, LinearProgress, Divider } from '@mui/material';
import { Mic, MicOff, Video as VideoIcon, VideoOff, PhoneOff, Users, Copy, MessageSquare, Lock, Clock, UserCheck, Download } from 'lucide-react';
import { useSession } from '../context/SessionContext';
import { useAuth } from '../context/AuthContext';
import { generateSummary } from '../services/ai';

const LiveGD = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { sessions, currentSession, lockSession, endSession, admitFromWaiting, addToTranscript, setCurrentSession } = useSession();
    const { userEmail } = useAuth();

    const [isMuted, setIsMuted] = useState(false);
    const [isVideoOff, setIsVideoOff] = useState(false);
    const [showInvite, setShowInvite] = useState(false);
    const [showEndDialog, setShowEndDialog] = useState(false);
    const [showWaitingList, setShowWaitingList] = useState(false);
    const [timeRemaining, setTimeRemaining] = useState(0);
    const [isRecording, setIsRecording] = useState(false);

    const videoRef = useRef<HTMLVideoElement>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const recognitionRef = useRef<any>(null);

    const session = sessions.find(s => s.id === id) || currentSession;
    const isHost = session?.hostEmail === userEmail;

    useEffect(() => {
        if (!session) {
            navigate('/join');
            return;
        }

        setCurrentSession(session);

        // Timer countdown
        if (session.startTime) {
            const interval = setInterval(() => {
                const elapsed = Math.floor((Date.now() - new Date(session.startTime!).getTime()) / 60000);
                const remaining = session.timeLimit - elapsed;
                setTimeRemaining(remaining > 0 ? remaining : 0);

                if (remaining <= 0 && isHost) {
                    handleEndSession();
                }
            }, 1000);

            return () => clearInterval(interval);
        }
    }, [session, id, navigate]);

    useEffect(() => {
        // Access Camera
        const startCamera = async () => {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
                streamRef.current = stream;
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                }
            } catch (err) {
                console.error("Error accessing camera:", err);
            }
        };

        startCamera();

        // Initialize Speech Recognition
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
            recognitionRef.current = new SpeechRecognition();
            recognitionRef.current.continuous = true;
            recognitionRef.current.interimResults = false;

            recognitionRef.current.onresult = (event: any) => {
                const transcript = event.results[event.results.length - 1][0].transcript;
                const text = `${userEmail?.split('@')[0]}: ${transcript}`;
                if (session) {
                    addToTranscript(session.id, text);
                }
            };

            recognitionRef.current.onerror = (event: any) => {
                console.error('Speech recognition error:', event.error);
            };
        }

        return () => {
            if (streamRef.current) {
                streamRef.current.getTracks().forEach(track => track.stop());
            }
            if (recognitionRef.current) {
                recognitionRef.current.stop();
            }
        };
    }, [session, userEmail, addToTranscript]);

    const toggleRecording = () => {
        if (!recognitionRef.current) {
            alert('Speech recognition not supported in this browser');
            return;
        }

        if (isRecording) {
            recognitionRef.current.stop();
        } else {
            recognitionRef.current.start();
        }
        setIsRecording(!isRecording);
    };

    const handleCopyInvite = () => {
        if (!session) return;
        const url = session.type === 'public'
            ? `${window.location.origin}/session/${id}`
            : `Join code: ${session.code}`;
        navigator.clipboard.writeText(url);
        setShowInvite(true);
    };

    const handleLockSession = () => {
        if (session && isHost) {
            lockSession(session.id);
        }
    };

    const handleEndSession = async () => {
        if (!session) return;

        // Save transcript
        const sessionData = {
            id: session.id,
            topic: session.topic,
            transcript: session.transcript.join('\n'),
            timestamp: new Date().toISOString(),
        };

        const existingTranscripts = JSON.parse(localStorage.getItem('sessionTranscripts') || '[]');
        existingTranscripts.push(sessionData);
        localStorage.setItem('sessionTranscripts', JSON.stringify(existingTranscripts));

        // Stop camera and recognition
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
        }
        if (recognitionRef.current && isRecording) {
            recognitionRef.current.stop();
        }

        // End session for all
        endSession(session.id);
        navigate('/recordings');
    };

    const handleAdmitParticipant = (participantId: string) => {
        if (session && isHost) {
            admitFromWaiting(session.id, participantId);
        }
    };

    const downloadTranscript = () => {
        if (!session) return;
        const blob = new Blob([session.transcript.join('\n')], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `transcript-${session.topic.replace(/\s+/g, '-')}.txt`;
        a.click();
    };

    if (!session) {
        return null;
    }

    const progress = session.startTime
        ? ((Date.now() - new Date(session.startTime).getTime()) / (session.timeLimit * 60000)) * 100
        : 0;

    return (
        <Box sx={{ height: 'calc(100vh - 64px)' }}>
            {/* Header */}
            <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box sx={{ flex: 1 }}>
                    <Typography variant="h5" fontWeight="bold">{session.topic}</Typography>
                    <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', mt: 0.5 }}>
                        <Chip
                            icon={<Clock size={14} />}
                            label={`${timeRemaining} min remaining`}
                            size="small"
                            color={timeRemaining < 5 ? 'error' : 'primary'}
                        />
                        <Chip
                            icon={<Users size={14} />}
                            label={`${session.participants.length} participants`}
                            size="small"
                        />
                        {session.isLocked && <Chip icon={<Lock size={14} />} label="Locked" size="small" color="warning" />}
                        {isHost && <Chip label="Host" size="small" color="success" />}
                    </Box>
                </Box>
                <Box sx={{ display: 'flex', gap: 1 }}>
                    {isHost && session.waitingList.length > 0 && (
                        <Button
                            variant="outlined"
                            startIcon={<UserCheck size={18} />}
                            onClick={() => setShowWaitingList(true)}
                            sx={{ borderRadius: 2 }}
                        >
                            Waiting ({session.waitingList.length})
                        </Button>
                    )}
                    {isHost && !session.isLocked && (
                        <Button
                            variant="outlined"
                            startIcon={<Lock size={18} />}
                            onClick={handleLockSession}
                            sx={{ borderRadius: 2 }}
                        >
                            Lock Meeting
                        </Button>
                    )}
                    <Button
                        variant="outlined"
                        startIcon={<Copy size={18} />}
                        onClick={handleCopyInvite}
                        sx={{ borderRadius: 2 }}
                    >
                        {session.type === 'public' ? 'Copy Link' : 'Copy Code'}
                    </Button>
                </Box>
            </Box>

            {/* Progress Bar */}
            <LinearProgress
                variant="determinate"
                value={Math.min(progress, 100)}
                sx={{ mb: 2, height: 6, borderRadius: 3 }}
            />

            <Grid container spacing={2} sx={{ height: 'calc(100% - 120px)' }}>
                {/* Video Grid */}
                <Grid item xs={12} md={8} sx={{ height: '100%' }}>
                    <Paper
                        elevation={0}
                        sx={{
                            height: '100%',
                            bgcolor: '#000',
                            borderRadius: 3,
                            overflow: 'hidden',
                            position: 'relative',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}
                    >
                        <video
                            ref={videoRef}
                            autoPlay
                            muted
                            playsInline
                            style={{
                                width: '100%',
                                height: '100%',
                                objectFit: 'cover',
                                transform: 'scaleX(-1)',
                                display: isVideoOff ? 'none' : 'block'
                            }}
                        />

                        {isVideoOff && (
                            <Box sx={{ textAlign: 'center', color: 'white' }}>
                                <VideoOff size={64} />
                                <Typography sx={{ mt: 2 }}>Camera Off</Typography>
                            </Box>
                        )}

                        {/* Controls */}
                        <Box sx={{
                            position: 'absolute',
                            bottom: 20,
                            left: '50%',
                            transform: 'translateX(-50%)',
                            display: 'flex',
                            gap: 2,
                            bgcolor: 'rgba(0,0,0,0.7)',
                            backdropFilter: 'blur(10px)',
                            p: 1.5,
                            borderRadius: 3
                        }}>
                            <IconButton
                                onClick={() => setIsMuted(!isMuted)}
                                sx={{ bgcolor: isMuted ? 'error.main' : 'rgba(255,255,255,0.2)', color: 'white' }}
                            >
                                {isMuted ? <MicOff /> : <Mic />}
                            </IconButton>
                            <IconButton
                                onClick={() => setIsVideoOff(!isVideoOff)}
                                sx={{ bgcolor: isVideoOff ? 'error.main' : 'rgba(255,255,255,0.2)', color: 'white' }}
                            >
                                {isVideoOff ? <VideoOff /> : <VideoIcon />}
                            </IconButton>
                            <IconButton
                                onClick={toggleRecording}
                                sx={{ bgcolor: isRecording ? 'success.main' : 'rgba(255,255,255,0.2)', color: 'white' }}
                            >
                                <MessageSquare />
                            </IconButton>
                            <IconButton
                                onClick={() => setShowEndDialog(true)}
                                sx={{ bgcolor: 'error.main', color: 'white' }}
                            >
                                <PhoneOff />
                            </IconButton>
                        </Box>

                        <Box sx={{ position: 'absolute', top: 16, right: 16, bgcolor: 'rgba(0,0,0,0.6)', color: 'white', px: 2, py: 0.5, borderRadius: 2 }}>
                            <Typography variant="caption" fontWeight="bold">You</Typography>
                        </Box>

                        {isRecording && (
                            <Box sx={{ position: 'absolute', top: 16, left: 16, bgcolor: 'error.main', color: 'white', px: 2, py: 0.5, borderRadius: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Box sx={{ width: 8, height: 8, bgcolor: 'white', borderRadius: '50%', animation: 'pulse 1.5s infinite' }} />
                                <Typography variant="caption" fontWeight="bold">Recording</Typography>
                            </Box>
                        )}
                    </Paper>
                </Grid>

                {/* Sidebar */}
                <Grid item xs={12} md={4} sx={{ height: '100%' }}>
                    <Paper elevation={0} sx={{ height: '100%', display: 'flex', flexDirection: 'column', borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
                        <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <MessageSquare size={20} />
                                <Typography fontWeight="bold">Live Transcript</Typography>
                            </Box>
                            <IconButton size="small" onClick={downloadTranscript}>
                                <Download size={18} />
                            </IconButton>
                        </Box>

                        <Box sx={{ flexGrow: 1, overflowY: 'auto', p: 2 }}>
                            {session.transcript.length === 0 ? (
                                <Box sx={{ textAlign: 'center', py: 4 }}>
                                    <MessageSquare size={48} color="#ccc" />
                                    <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                                        {isRecording ? 'Start speaking...' : 'Click mic button to start recording'}
                                    </Typography>
                                </Box>
                            ) : (
                                session.transcript.map((t, i) => (
                                    <Box key={i} sx={{ mb: 2 }}>
                                        <Typography variant="caption" color="primary" fontWeight="bold">
                                            {t.split(':')[0]}
                                        </Typography>
                                        <Typography variant="body2" sx={{ bgcolor: 'grey.50', p: 1.5, borderRadius: 2, mt: 0.5 }}>
                                            {t.split(':').slice(1).join(':')}
                                        </Typography>
                                    </Box>
                                ))
                            )}
                        </Box>

                        <Divider />

                        {/* Participants */}
                        <Box sx={{ p: 2 }}>
                            <Typography variant="caption" fontWeight="bold" color="text.secondary">
                                PARTICIPANTS ({session.participants.length})
                            </Typography>
                            <List dense>
                                {session.participants.map((p) => (
                                    <ListItem key={p.id} sx={{ px: 0 }}>
                                        <ListItemAvatar>
                                            <Avatar sx={{ width: 32, height: 32, bgcolor: p.isHost ? 'primary.main' : 'grey.400' }}>
                                                {p.name[0].toUpperCase()}
                                            </Avatar>
                                        </ListItemAvatar>
                                        <ListItemText
                                            primary={p.name}
                                            secondary={p.isHost ? 'Host' : 'Participant'}
                                            primaryTypographyProps={{ variant: 'body2' }}
                                            secondaryTypographyProps={{ variant: 'caption' }}
                                        />
                                    </ListItem>
                                ))}
                            </List>
                        </Box>
                    </Paper>
                </Grid>
            </Grid>

            {/* Snackbar */}
            <Snackbar open={showInvite} autoHideDuration={3000} onClose={() => setShowInvite(false)}>
                <Alert severity="success">
                    {session.type === 'public' ? 'Link copied!' : 'Code copied!'}
                </Alert>
            </Snackbar>

            {/* End Session Dialog */}
            <Dialog open={showEndDialog} onClose={() => setShowEndDialog(false)}>
                <DialogTitle>{isHost ? 'End Session for All?' : 'Leave Session?'}</DialogTitle>
                <DialogContent>
                    <Typography>
                        {isHost
                            ? 'This will end the session for all participants. The transcript will be saved automatically.'
                            : 'Are you sure you want to leave this session?'
                        }
                    </Typography>
                    <Box sx={{ mt: 2, p: 2, bgcolor: 'info.light', borderRadius: 2 }}>
                        <Typography variant="body2" fontWeight="bold">
                            📝 {session.transcript.length} transcript segments will be saved
                        </Typography>
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setShowEndDialog(false)}>Cancel</Button>
                    <Button variant="contained" color="error" onClick={handleEndSession}>
                        {isHost ? 'End for All' : 'Leave'}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Waiting List Dialog */}
            <Dialog open={showWaitingList} onClose={() => setShowWaitingList(false)} maxWidth="sm" fullWidth>
                <DialogTitle>Waiting Room ({session.waitingList.length})</DialogTitle>
                <DialogContent>
                    <List>
                        {session.waitingList.map((p) => (
                            <ListItem
                                key={p.id}
                                secondaryAction={
                                    <Button
                                        size="small"
                                        variant="contained"
                                        onClick={() => handleAdmitParticipant(p.id)}
                                    >
                                        Admit
                                    </Button>
                                }
                            >
                                <ListItemAvatar>
                                    <Avatar>{p.name[0].toUpperCase()}</Avatar>
                                </ListItemAvatar>
                                <ListItemText primary={p.name} secondary={p.email} />
                            </ListItem>
                        ))}
                    </List>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setShowWaitingList(false)}>Close</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default LiveGD;
