package com.ldi.eventms.audit.aspect;

import com.ldi.eventms.audit.service.AuditService;
import lombok.RequiredArgsConstructor;
import org.aspectj.lang.JoinPoint;
import org.aspectj.lang.annotation.AfterReturning;
import org.aspectj.lang.annotation.Aspect;
import org.aspectj.lang.reflect.MethodSignature;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

/**
 * AOP Aspect to automatically intercept methods annotated with @Auditable
 * and create audit log entries.
 */
@Aspect
@Component
@RequiredArgsConstructor
public class AuditAspect {

    private static final Logger log = LoggerFactory.getLogger(AuditAspect.class);
    private final AuditService auditService;

    @AfterReturning(pointcut = "@annotation(auditable)", returning = "result")
    public void logAuditActivity(JoinPoint joinPoint, Auditable auditable, Object result) {
        try {
            String entityType = auditable.entityType();
            String action = auditable.action();

            Long entityId = null;
            if (result != null) {
                // Try to extract ID if the method returns an entity or DTO with an getId() method
                try {
                    java.lang.reflect.Method getIdMethod = result.getClass().getMethod("getId");
                    Object idValue = getIdMethod.invoke(result);
                    if (idValue instanceof Long) {
                        entityId = (Long) idValue;
                    }
                } catch (NoSuchMethodException ignored) {
                    // Result doesn't have an ID, that's fine
                }
            } else {
                // If it's a void method (e.g., delete), try to find an 'id' parameter
                MethodSignature signature = (MethodSignature) joinPoint.getSignature();
                String[] parameterNames = signature.getParameterNames();
                Object[] args = joinPoint.getArgs();

                for (int i = 0; i < parameterNames.length; i++) {
                    if ("id".equals(parameterNames[i]) && args[i] instanceof Long) {
                        entityId = (Long) args[i];
                        break;
                    }
                }
            }

            String description = String.format("Method %s.%s executed successfully",
                    joinPoint.getSignature().getDeclaringType().getSimpleName(),
                    joinPoint.getSignature().getName());

            auditService.log(entityType, entityId, action, description);
        } catch (Exception ex) {
            log.error("Failed to write audit log via AOP", ex);
        }
    }
}
