import { useEffect, useState } from 'react';
import { Container, Typography, Button, List, ListItem, ListItemText, Paper, TextField, Box } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useSession } from '../context/SessionContext';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

interface Session {
    id: string;
    topic: string;
    status: string;
}

const Lobby = () => {
    const [sessions, setSessions] = useState<Session[]>([]);
    const [newTopic, setNewTopic] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        fetchSessions();
    }, []);

    const fetchSessions = async () => {
        try {
            const response = await axios.get(`${import.meta.env.VITE_API_URL}/sessions`);
            setSessions(response.data);
        } catch (error) {
            console.error('Error fetching sessions:', error);
        }
    };

    const createSession = async () => {
        if (!newTopic) return;
        try {
            await axios.post(`${import.meta.env.VITE_API_URL}/sessions`, { topic: newTopic });
            setNewTopic('');
            fetchSessions();
        } catch (error) {
            console.error('Error creating session:', error);
        }
    };

    const { joinSession } = useSession();
    const { userEmail } = useAuth();

    const handleJoin = async (sessionId: string) => {
        if (!userEmail) return;

        await joinSession(sessionId, {
            name: userEmail.split('@')[0],
            email: userEmail,
            isHost: false
        });
        navigate(`/session/${sessionId}`);
    };

    return (
        <Container maxWidth="md" sx={{ mt: 4 }}>
            <Typography variant="h3" gutterBottom>
                GD Lobby
            </Typography>

            <Paper sx={{ p: 2, mb: 4 }}>
                <Box display="flex" gap={2}>
                    <TextField
                        fullWidth
                        label="New Topic"
                        value={newTopic}
                        onChange={(e) => setNewTopic(e.target.value)}
                    />
                    <Button variant="contained" onClick={createSession}>
                        Create
                    </Button>
                </Box>
            </Paper>

            <List>
                {sessions.map((session) => (
                    <Paper key={session.id} sx={{ mb: 2 }}>
                        <ListItem
                            secondaryAction={
                                <Button variant="outlined" onClick={() => handleJoin(session.id)}>
                                    Join
                                </Button>
                            }
                        >
                            <ListItemText
                                primary={session.topic}
                                secondary={`Status: ${session.status}`}
                            />
                        </ListItem>
                    </Paper>
                ))}
            </List>
        </Container>
    );
};

export default Lobby;
