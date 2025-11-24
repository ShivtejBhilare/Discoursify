import React, { createContext, useContext, useState, type ReactNode } from 'react';
import axios from 'axios';

interface Participant {
    id: string;
    name: string;
    email: string;
    isHost: boolean;
    joinedAt: Date;
    speakingTime: number;
}

interface Session {
    id: string;
    topic: string;
    type: 'public' | 'private';
    code: string;
    hostId: string;
    hostEmail: string;
    timeLimit: number;
    startTime: Date | null;
    isLocked: boolean;
    hasWaitingRoom: boolean;
    participants: Participant[];
    waitingList: Participant[];
    transcript: string[];
    description?: string;
}

interface SessionContextType {
    sessions: Session[];
    currentSession: Session | null;
    createSession: (session: Omit<Session, 'id' | 'code' | 'participants' | 'waitingList' | 'transcript' | 'startTime' | 'isLocked'>, host?: Omit<Participant, 'id' | 'joinedAt' | 'speakingTime'>) => Promise<string>;
    joinSession: (sessionId: string, participant: Omit<Participant, 'id' | 'joinedAt' | 'speakingTime'>) => boolean;
    joinByCode: (code: string, participant: Omit<Participant, 'id' | 'joinedAt' | 'speakingTime'>) => string | null;
    lockSession: (sessionId: string) => void;
    endSession: (sessionId: string) => void;
    admitFromWaiting: (sessionId: string, participantId: string) => void;
    addToTranscript: (sessionId: string, text: string) => void;
    setCurrentSession: (session: Session | null) => void;
}

const SessionContext = createContext<SessionContextType | undefined>(undefined);

const generateCode = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};

export const SessionProvider = ({ children }: { children: ReactNode }) => {
    const [sessions, setSessions] = useState<Session[]>([]);
    const [currentSession, setCurrentSession] = useState<Session | null>(null);

    // Fetch all sessions on mount
    React.useEffect(() => {
        const fetchSessions = async () => {
            try {
                const response = await axios.get('http://localhost:8081/api/sessions');
                setSessions(response.data);
            } catch (error) {
                console.error('Error fetching sessions:', error);
            }
        };
        fetchSessions();
    }, []);

    // Persist current session
    React.useEffect(() => {
        if (currentSession) {
            localStorage.setItem('currentSessionId', currentSession.id);
        } else {
            localStorage.removeItem('currentSessionId');
        }
    }, [currentSession]);

    // Restore session on reload
    React.useEffect(() => {
        const savedSessionId = localStorage.getItem('currentSessionId');
        if (savedSessionId && sessions.length > 0 && !currentSession) {
            const session = sessions.find(s => s.id === savedSessionId);
            if (session) {
                setCurrentSession(session);
            }
        }
    }, [sessions, currentSession]);

    const createSession = async (sessionData: Omit<Session, 'id' | 'code' | 'participants' | 'waitingList' | 'transcript' | 'startTime' | 'isLocked'>, host?: Omit<Participant, 'id' | 'joinedAt' | 'speakingTime'>) => {
        try {
            // Generate a code for the session
            const code = generateCode();

            // Prepare data for backend
            const backendData = {
                ...sessionData,
                code,
                startTime: null,
                status: 'SCHEDULED'
            };

            // Call backend API
            const response = await axios.post('http://localhost:8081/api/sessions', backendData);
            const newSession = response.data;

            // Initialize frontend-specific fields
            const sessionWithParticipants: Session = {
                ...newSession,
                participants: [],
                waitingList: [],
                transcript: [],
                isLocked: false
            };

            // If host is provided, add them immediately
            if (host) {
                const hostParticipant: Participant = {
                    ...host,
                    id: `participant-${Date.now()}`,
                    joinedAt: new Date(),
                    speakingTime: 0,
                    isHost: true
                };
                sessionWithParticipants.participants.push(hostParticipant);

                // If starting now (implied by presence of host), set as current
                setCurrentSession(sessionWithParticipants);
            }

            setSessions(prev => [...prev, sessionWithParticipants]);
            return newSession.id;
        } catch (error) {
            console.error('Error creating session:', error);
            throw error;
        }
    };

    const joinSession = (sessionId: string, participantData: Omit<Participant, 'id' | 'joinedAt' | 'speakingTime'>) => {
        const session = sessions.find(s => s.id === sessionId);
        if (!session || session.isLocked) return false;

        const participant: Participant = {
            ...participantData,
            id: `participant-${Date.now()}`,
            joinedAt: new Date(),
            speakingTime: 0,
        };

        setSessions(prev => prev.map(s => {
            if (s.id === sessionId) {
                if (s.hasWaitingRoom && !participant.isHost) {
                    return { ...s, waitingList: [...s.waitingList, participant] };
                } else {
                    const updatedSession = {
                        ...s,
                        participants: [...s.participants, participant],
                        startTime: s.startTime || new Date()
                    };
                    if (participant.isHost || s.participants.length === 0) {
                        setCurrentSession(updatedSession);
                    }
                    return updatedSession;
                }
            }
            return s;
        }));

        return true;
    };

    const joinByCode = (code: string, participantData: Omit<Participant, 'id' | 'joinedAt' | 'speakingTime'>) => {
        const session = sessions.find(s => s.code === code);
        if (!session) return null;

        const success = joinSession(session.id, participantData);
        return success ? session.id : null;
    };

    const lockSession = (sessionId: string) => {
        setSessions(prev => prev.map(s =>
            s.id === sessionId ? { ...s, isLocked: true } : s
        ));
    };

    const endSession = (sessionId: string) => {
        setSessions(prev => prev.filter(s => s.id !== sessionId));
        if (currentSession?.id === sessionId) {
            setCurrentSession(null);
        }
    };

    const admitFromWaiting = (sessionId: string, participantId: string) => {
        setSessions(prev => prev.map(s => {
            if (s.id === sessionId) {
                const participant = s.waitingList.find(p => p.id === participantId);
                if (participant) {
                    return {
                        ...s,
                        participants: [...s.participants, participant],
                        waitingList: s.waitingList.filter(p => p.id !== participantId),
                    };
                }
            }
            return s;
        }));
    };

    const addToTranscript = (sessionId: string, text: string) => {
        setSessions(prev => prev.map(s =>
            s.id === sessionId ? { ...s, transcript: [...s.transcript, text] } : s
        ));
    };

    return (
        <SessionContext.Provider value={{
            sessions,
            currentSession,
            createSession,
            joinSession,
            joinByCode,
            lockSession,
            endSession,
            admitFromWaiting,
            addToTranscript,
            setCurrentSession,
        }}>
            {children}
        </SessionContext.Provider>
    );
};

export const useSession = () => {
    const context = useContext(SessionContext);
    if (!context) {
        throw new Error('useSession must be used within SessionProvider');
    }
    return context;
};
