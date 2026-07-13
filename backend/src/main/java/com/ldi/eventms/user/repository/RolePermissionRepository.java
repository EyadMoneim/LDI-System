package com.ldi.eventms.user.repository;

import com.ldi.eventms.user.model.RolePermission;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RolePermissionRepository extends JpaRepository<RolePermission, Long> {
    List<RolePermission> findByRoleName(String roleName);

    @Modifying
    @Query("DELETE FROM RolePermission r WHERE r.roleName = :roleName")
    void deleteByRoleName(@Param("roleName") String roleName);
}
