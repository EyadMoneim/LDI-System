package com.ldi.eventms.scan.repository;

import com.ldi.eventms.scan.model.ScanRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ScanRecordRepository extends JpaRepository<ScanRecord, Long> {
    
    // Check if a specific successful scan already exists for this participant and context
    boolean existsByParticipantIdAndContextAndSuccessTrue(Long participantId, String context);

    // Count successful scans for a context
    long countByContextAndSuccessTrue(String context);

    // Get successful scans for a context ordered by time, eagerly fetching participant to prevent LazyInitializationException
    @org.springframework.data.jpa.repository.Query("SELECT s FROM ScanRecord s LEFT JOIN FETCH s.participant WHERE s.context = :context AND s.success = true ORDER BY s.scannedAt DESC")
    java.util.List<ScanRecord> findByContextAndSuccessTrueOrderByScannedAtDesc(@org.springframework.data.repository.query.Param("context") String context);

    // Get recent scans order by scannedAt desc, eagerly fetching participant
    @org.springframework.data.jpa.repository.Query("SELECT s FROM ScanRecord s LEFT JOIN FETCH s.participant ORDER BY s.scannedAt DESC")
    java.util.List<ScanRecord> findRecentScans(org.springframework.data.domain.Pageable pageable);
}
