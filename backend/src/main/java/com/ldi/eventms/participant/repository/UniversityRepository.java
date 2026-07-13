package com.ldi.eventms.participant.repository;

import com.ldi.eventms.participant.model.University;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UniversityRepository extends JpaRepository<University, Long> {
    Optional<University> findByNameIgnoreCase(String name);
    List<University> findByActiveTrueOrderByNameAsc();
}
