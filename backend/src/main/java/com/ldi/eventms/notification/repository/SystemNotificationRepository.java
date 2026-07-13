package com.ldi.eventms.notification.repository;

import com.ldi.eventms.notification.model.SystemNotification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SystemNotificationRepository extends JpaRepository<SystemNotification, Long> {
    List<SystemNotification> findTop50ByOrderByTimestampDesc();
}
