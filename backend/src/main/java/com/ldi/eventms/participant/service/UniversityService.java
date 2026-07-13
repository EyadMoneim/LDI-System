package com.ldi.eventms.participant.service;

import com.ldi.eventms.exception.DuplicateResourceException;
import com.ldi.eventms.exception.ResourceNotFoundException;
import com.ldi.eventms.participant.dto.UniversityDTO;
import com.ldi.eventms.participant.model.University;
import com.ldi.eventms.participant.repository.UniversityRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class UniversityService {

    private final UniversityRepository universityRepository;

    public List<UniversityDTO> getAllUniversities() {
        return universityRepository.findAll().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public List<UniversityDTO> getActiveUniversities() {
        return universityRepository.findByActiveTrueOrderByNameAsc().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public UniversityDTO addUniversity(UniversityDTO dto) {
        if (universityRepository.findByNameIgnoreCase(dto.getName()).isPresent()) {
            throw new DuplicateResourceException("University", "name", dto.getName());
        }
        University university = University.builder()
                .name(dto.getName())
                .active(true)
                .build();
        return toDTO(universityRepository.save(university));
    }

    @Transactional
    public UniversityDTO updateUniversity(Long id, UniversityDTO dto) {
        University university = universityRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("University", "id", id));

        universityRepository.findByNameIgnoreCase(dto.getName())
                .ifPresent(existing -> {
                    if (!existing.getId().equals(id)) {
                        throw new DuplicateResourceException("University", "name", dto.getName());
                    }
                });

        university.setName(dto.getName());
        university.setActive(dto.isActive());
        return toDTO(universityRepository.save(university));
    }

    @Transactional
    public void deleteUniversity(Long id) {
        University university = universityRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("University", "id", id));
        university.softDelete();
        university.setActive(false);
        universityRepository.save(university);
    }

    private UniversityDTO toDTO(University university) {
        return UniversityDTO.builder()
                .id(university.getId())
                .name(university.getName())
                .active(university.isActive())
                .build();
    }
}
