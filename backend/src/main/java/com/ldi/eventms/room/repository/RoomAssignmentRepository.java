package com.ldi.eventms.room.repository;

import com.ldi.eventms.room.model.RoomAssignment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RoomAssignmentRepository extends JpaRepository<RoomAssignment, Long> {

    Optional<RoomAssignment> findByParticipantIdAndActiveTrue(Long participantId);
    
    List<RoomAssignment> findByRoomIdAndActiveTrue(Long roomId);
    
    boolean existsByParticipantIdAndActiveTrue(Long participantId);
}
