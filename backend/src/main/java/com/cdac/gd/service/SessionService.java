package com.cdac.gd.service;

import com.cdac.gd.model.Session;
import com.cdac.gd.repository.SessionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class SessionService {

    @Autowired
    private SessionRepository sessionRepository;

    public Session createSession(Session session) {
        session.setStartTime(LocalDateTime.now());
        session.setStatus("SCHEDULED");
        return sessionRepository.save(session);
    }

    public Session getSession(UUID id) {
        return sessionRepository.findById(id).orElse(null);
    }

    public List<Session> getAllSessions() {
        return sessionRepository.findAll();
    }

    public Session startSession(UUID id) {
        Session session = getSession(id);
        if (session != null) {
            session.setStatus("LIVE");
            return sessionRepository.save(session);
        }
        return null;
    }

    public Session endSession(UUID id) {
        Session session = getSession(id);
        if (session != null) {
            session.setStatus("COMPLETED");
            session.setEndTime(LocalDateTime.now());
            return sessionRepository.save(session);
        }
        return null;
    }
}
