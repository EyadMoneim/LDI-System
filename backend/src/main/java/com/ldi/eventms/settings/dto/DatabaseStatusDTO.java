package com.ldi.eventms.settings.dto;

import lombok.*;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DatabaseStatusDTO {
    private String connectionStatus;
    private String databaseType;
    private String host;
    private String port;
    private String databaseName;
    private String storageInfo;
}
