package com.cdac.gd.repository;

import com.cdac.gd.model.Session;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.UUID;
import java.util.List;

@Repository
public interface SessionRepository extends JpaRepository<Session, UUID> {
    List<Session> findByStatus(String status);

    Long countByStatus(String status);
}
