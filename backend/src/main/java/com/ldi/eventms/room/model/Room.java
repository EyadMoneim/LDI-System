package com.ldi.eventms.room.model;

import com.ldi.eventms.common.BaseEntity;
import jakarta.persistence.*;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import lombok.*;
import org.hibernate.annotations.Where;

@Entity
@Table(name = "rooms", uniqueConstraints = {
        @UniqueConstraint(columnNames = "room_number")
})
@Where(clause = "deleted = false")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Room extends BaseEntity {

    @NotBlank
    @Column(name = "room_number", nullable = false, unique = true, length = 20)
    private String roomNumber;

    @NotBlank
    @Column(name = "gender_type", nullable = false, length = 20)
    private String genderType; // MALE, FEMALE

    @NotBlank
    @Column(name = "role_type", nullable = false, length = 50)
    private String roleType; // STUDENT, SUPERVISOR, DRIVER

    @Min(1)
    @Max(4)
    @Column(nullable = false)
    @Builder.Default
    private int capacity = 4;

    @Min(0)
    @Max(4)
    @Column(name = "current_occupancy", nullable = false)
    @Builder.Default
    private int currentOccupancy = 0;

    @Column(nullable = false)
    @Builder.Default
    private boolean active = true;
    
    // Hibernate Optimistic Locking for thread safety during concurrent allocation
    @jakarta.persistence.Version
    private Long version;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "event_id")
    private com.ldi.eventms.event.model.Event event;
}
