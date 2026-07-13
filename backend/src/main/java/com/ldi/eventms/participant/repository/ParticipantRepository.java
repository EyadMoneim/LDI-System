package com.ldi.eventms.participant.repository;

import com.ldi.eventms.participant.model.Participant;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ParticipantRepository extends JpaRepository<Participant, Long> {

    Optional<Participant> findByUniqueCode(String uniqueCode);
    
    Optional<Participant> findByNationalId(String nationalId);
    
    Optional<Participant> findByEmail(String email);

    boolean existsByNationalId(String nationalId);

    boolean existsByEmail(String email);

    @Query("SELECT p FROM Participant p WHERE " +
            "LOWER(p.fullName) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
            "LOWER(p.nationalId) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
            "LOWER(p.email) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
            "LOWER(p.university) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
            "LOWER(p.uniqueCode) LIKE LOWER(CONCAT('%', :query, '%'))")
    Page<Participant> search(@Param("query") String query, Pageable pageable);

    Page<Participant> findByUniversityIgnoreCase(String university, Pageable pageable);
    
    Page<Participant> findByParticipantRoleIgnoreCase(String role, Pageable pageable);

    long countByCheckedInTrue();

    Optional<Participant> findByAssignedNumber(Integer assignedNumber);

    @Query("SELECT p.assignedNumber FROM Participant p WHERE p.assignedNumber BETWEEN :min AND :max AND p.deleted = false")
    java.util.List<Integer> findAssignedNumbersInRange(@Param("min") int min, @Param("max") int max);

    long countByParticipantRoleIgnoreCase(String role);

    long countByParticipantRoleIgnoreCaseAndCheckedInTrue(String role);

    long countByGenderIgnoreCase(String gender);

    @Query("SELECT p.university, COUNT(p) FROM Participant p WHERE p.deleted = false GROUP BY p.university")
    java.util.List<Object[]> countByUniversity();
}
