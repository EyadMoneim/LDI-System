package com.ldi.eventms.utils;

import java.util.UUID;

public class IdGenerator {

    private IdGenerator() {
    }

    /**
     * Generates a unique 8-character string for Participant QR codes.
     */
    public static String generateUniqueCode() {
        return UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    }
}
