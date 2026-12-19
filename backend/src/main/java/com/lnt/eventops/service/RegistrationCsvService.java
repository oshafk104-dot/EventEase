package com.lnt.eventops.service;

import com.lnt.eventops.entity.Registration;
import org.springframework.stereotype.Service;
import java.io.BufferedWriter;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/** Writes and reads a temporary UTF-8 CSV file for an administrator's download. */
@Service
public class RegistrationCsvService {
    public byte[] export(List<Registration> registrations) {
        Path file = null;
        try {
            file = Files.createTempFile("eventease-registrations-", ".csv");
            try (BufferedWriter writer = Files.newBufferedWriter(file, StandardCharsets.UTF_8)) {
                writer.write("registrationId,eventCode,attendeeName,attendeeEmail,phone,sessionSelection,registrationDate,registrationStatus");
                writer.newLine();
                for (Registration r : registrations) {
                    writer.write(Stream.of(r.getRegistrationId(), r.getEvent() == null ? "" : r.getEvent().getEventCode(),
                            r.getAttendeeName(), r.getAttendeeEmail(), r.getPhone(), r.getSessionSelection(),
                            r.getRegistrationDate(), r.getRegistrationStatus())
                            .map(this::cell).collect(Collectors.joining(",")));
                    writer.newLine();
                }
            }
            return Files.readAllBytes(file);
        } catch (IOException ex) {
            throw new IllegalStateException("Could not export registrations", ex);
        } finally {
            if (file != null) {
                try { Files.deleteIfExists(file); } catch (IOException ex) { file.toFile().deleteOnExit(); }
            }
        }
    }
    private String cell(Object value) {
        String text = value == null ? "" : value.toString();
        if (text.matches("(?s)^[\\s]*[=+@-].*")) text = "'" + text;
        return "\"" + text.replace("\"", "\"\"") + "\"";
    }
}
