package com.ldi.eventms.participant.service;

import com.ldi.eventms.audit.aspect.Auditable;
import com.ldi.eventms.exception.DuplicateResourceException;
import com.ldi.eventms.exception.ResourceNotFoundException;
import com.ldi.eventms.notification.service.EmailService;
import com.ldi.eventms.participant.dto.ParticipantDTO;
import com.ldi.eventms.participant.dto.ParticipantRegistrationRequest;
import com.ldi.eventms.participant.mapper.ParticipantMapper;
import com.ldi.eventms.participant.model.Participant;
import com.ldi.eventms.participant.repository.ParticipantRepository;
import com.ldi.eventms.qr.service.QrCodeService;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ParticipantService {

    private static final Logger log = LoggerFactory.getLogger(ParticipantService.class);
    
    private final ParticipantRepository participantRepository;
    private final QrCodeService qrCodeService;
    private final EmailService emailService;
    private final com.ldi.eventms.room.service.RoomAllocationService roomAllocationService;

    @jakarta.persistence.PersistenceContext
    private jakarta.persistence.EntityManager entityManager;

    private synchronized Integer findNextAvailableNumber(int min, int max) {
        java.util.List<Integer> assigned = participantRepository.findAssignedNumbersInRange(min, max);
        for (int i = min; i <= max; i++) {
            if (!assigned.contains(i)) {
                return i;
            }
        }
        throw new com.ldi.eventms.exception.BusinessRuleException("No available numbers left in range " + min + " to " + max);
    }

    @Transactional
    @Auditable(entityType = "Participant", action = "REGISTER")
    public ParticipantDTO registerParticipant(ParticipantRegistrationRequest request) {
        if (participantRepository.existsByNationalId(request.getNationalId())) {
            throw new DuplicateResourceException("Participant", "nationalId", request.getNationalId());
        }
        if (participantRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateResourceException("Participant", "email", request.getEmail());
        }

        // Determine assigned sequential number first
        Integer assignedNumber;
        if ("STUDENT".equalsIgnoreCase(request.getParticipantRole())) {
            assignedNumber = findNextAvailableNumber(1, 200);
        } else if ("SUPERVISOR".equalsIgnoreCase(request.getParticipantRole()) ||
                   "DRIVER".equalsIgnoreCase(request.getParticipantRole()) ||
                   "OC".equalsIgnoreCase(request.getParticipantRole()) ||
                   "DOCTOR".equalsIgnoreCase(request.getParticipantRole()) ||
                   "WORKER".equalsIgnoreCase(request.getParticipantRole())) {
            assignedNumber = findNextAvailableNumber(201, 250);
        } else {
            assignedNumber = findNextAvailableNumber(201, 250);
        }

        String uniqueCode = String.format("LDI-QR-%03d", assignedNumber);

        Participant participant = Participant.builder()
                .uniqueCode(uniqueCode)
                .fullName(request.getFullName())
                .gender(request.getGender())
                .nationalId(request.getNationalId())
                .email(request.getEmail())
                .mobileNumber(request.getMobileNumber())
                .university(request.getUniversity())
                .participantRole(request.getParticipantRole())
                .assignedNumber(assignedNumber)
                .qrCodeData(uniqueCode)
                .active(true)
                .checkedIn(false)
                .build();

        Participant saved = participantRepository.save(participant);
        log.info("Registered new participant: {} with code: {}, number: {}", saved.getFullName(), saved.getUniqueCode(), saved.getAssignedNumber());

        // Generate QR code
        String qrContent = saved.getUniqueCode();
        byte[] qrCode = qrCodeService.generateQrCodeImage(qrContent);
        emailService.sendQrCodeEmail(saved.getEmail(), saved.getFullName(), qrCode);

        return ParticipantMapper.toDTO(saved);
    }

    public Page<ParticipantDTO> getAllParticipants(Pageable pageable) {
        return participantRepository.findAll(pageable).map(participant -> {
            ParticipantDTO dto = ParticipantMapper.toDTO(participant);
            dto.setRoom(roomAllocationService.getParticipantRoom(participant.getId()));
            return dto;
        });
    }


    public ParticipantDTO getParticipantById(Long id) {
        return participantRepository.findById(id)
                .map(ParticipantMapper::toDTO)
                .orElseThrow(() -> new ResourceNotFoundException("Participant", "id", id));
    }

    public ParticipantDTO getParticipantByUniqueCode(String uniqueCode) {
        return participantRepository.findByUniqueCode(uniqueCode)
                .map(ParticipantMapper::toDTO)
                .orElseThrow(() -> new ResourceNotFoundException("Participant", "uniqueCode", uniqueCode));
    }

    @Transactional
    @Auditable(entityType = "Participant", action = "UPDATE")
    public ParticipantDTO updateParticipant(Long id, ParticipantRegistrationRequest request) {
        Participant participant = participantRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Participant", "id", id));

        if (!participant.getNationalId().equals(request.getNationalId()) && participantRepository.existsByNationalId(request.getNationalId())) {
            throw new com.ldi.eventms.exception.DuplicateResourceException("Participant", "nationalId", request.getNationalId());
        }
        if (!participant.getEmail().equals(request.getEmail()) && participantRepository.existsByEmail(request.getEmail())) {
            throw new com.ldi.eventms.exception.DuplicateResourceException("Participant", "email", request.getEmail());
        }

        participant.setFullName(request.getFullName());
        participant.setGender(request.getGender());
        participant.setNationalId(request.getNationalId());
        participant.setEmail(request.getEmail());
        participant.setMobileNumber(request.getMobileNumber());
        participant.setUniversity(request.getUniversity());
        participant.setParticipantRole(request.getParticipantRole());

        Participant updated = participantRepository.save(participant);
        return ParticipantMapper.toDTO(updated);
    }

    public byte[] getParticipantQrImage(String uniqueCode) {
        // Verify participant exists
        Participant participant = participantRepository.findByUniqueCode(uniqueCode)
                .orElseThrow(() -> new ResourceNotFoundException("Participant", "uniqueCode", uniqueCode));
        return qrCodeService.generateQrCodeImage(participant.getUniqueCode());
    }

    public Page<ParticipantDTO> searchParticipants(String query, Pageable pageable) {
        return participantRepository.search(query, pageable).map(participant -> {
            ParticipantDTO dto = ParticipantMapper.toDTO(participant);
            dto.setRoom(roomAllocationService.getParticipantRoom(participant.getId()));
            return dto;
        });
    }

    @Transactional
    @Auditable(entityType = "Participant", action = "DELETE")
    public void deleteParticipant(Long id) {
        Participant participant = participantRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Participant", "id", id));
        participant.softDelete();
        participant.setActive(false);
        participantRepository.save(participant);

        // Remove from room assignment (also decrements room occupancy)
        roomAllocationService.unassignRoomFromParticipant(id);

        // Soft delete related records via EntityManager for performance and to avoid cyclic repo dependencies
        entityManager.createQuery("UPDATE ScanRecord s SET s.deleted = true WHERE s.participant.id = :id").setParameter("id", id).executeUpdate();
        entityManager.createQuery("UPDATE MealRecord m SET m.deleted = true WHERE m.participantId = :id").setParameter("id", id).executeUpdate();
        entityManager.createQuery("UPDATE ActivityAttendance a SET a.deleted = true WHERE a.participantId = :id").setParameter("id", id).executeUpdate();
        entityManager.createQuery("UPDATE SurveyResponse s SET s.deleted = true WHERE s.participant.id = :id").setParameter("id", id).executeUpdate();
    }
}
