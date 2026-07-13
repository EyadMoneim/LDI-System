package com.ldi.eventms.room.repository;

import com.ldi.eventms.room.model.Room;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RoomRepository extends JpaRepository<Room, Long> {

    Optional<Room> findByRoomNumber(String roomNumber);

    @Modifying
    @Query(value = "DELETE FROM rooms WHERE room_number = :roomNumber", nativeQuery = true)
    void hardDeleteByRoomNumber(@Param("roomNumber") String roomNumber);

    /**
     * Finds the first available room matching gender and role, sorted by highest occupancy first.
     * This "fills" existing rooms before opening new ones.
     */
    @Query("SELECT r FROM Room r WHERE r.genderType = :gender " +
           "AND r.roleType = :role " +
           "AND r.currentOccupancy < r.capacity AND r.active = true " +
           "ORDER BY r.currentOccupancy DESC")
    List<Room> findAvailableRooms(
            @Param("gender") String gender,
            @Param("role") String role,
            Pageable pageable);

    @Query("SELECT DISTINCT r FROM Room r " +
           "LEFT JOIN RoomAssignment ra ON r.id = ra.roomId AND ra.active = true " +
           "LEFT JOIN Participant p ON ra.participantId = p.id " +
           "WHERE LOWER(r.roomNumber) LIKE LOWER(CONCAT('%', :query, '%')) " +
           "OR LOWER(p.uniqueCode) LIKE LOWER(CONCAT('%', :query, '%')) " +
           "OR CAST(p.id AS string) LIKE CONCAT('%', :query, '%') " +
           "OR LOWER(p.university) LIKE LOWER(CONCAT('%', :query, '%'))")
    Page<Room> search(@Param("query") String query, Pageable pageable);
    
    @Query(value = "SELECT COUNT(*) FROM rooms", nativeQuery = true)
    long countTotalRoomsIncludingDeleted();
    
    @Query("SELECT r.roomNumber FROM Room r WHERE r.active = true")
    List<String> findAllActiveRoomNumbers();

    @Query("SELECT COUNT(r) FROM Room r")
    long countTotalRooms();
    
    @Query("SELECT SUM(r.currentOccupancy) FROM Room r")
    Long sumTotalOccupancy();
    
    @Query("SELECT SUM(r.capacity) FROM Room r")
    Long sumTotalCapacity();
}
