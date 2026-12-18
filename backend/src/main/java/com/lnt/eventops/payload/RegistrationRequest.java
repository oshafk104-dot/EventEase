package com.lnt.eventops.payload;

import com.lnt.eventops.entity.Registration;
import javax.validation.constraints.*;
import java.time.LocalDate;

/**
 * Request body for creating/updating a Registration.
 * References the event by id.
 */
public class RegistrationRequest {

    @NotNull(message = "Event id is required")
    private Long eventId;

    @NotBlank(message = "Attendee name is required")
    @Size(max = 120)
    private String attendeeName;

    @Email(message = "Email must be valid")
    @Size(max = 120)
    private String attendeeEmail;

    @Size(max = 20)
    private String phone;

    private LocalDate registrationDate;

    private Registration.RegistrationStatus registrationStatus;

    @Size(max = 300)
    private String sessionSelection;

    public Long getEventId() { return eventId; }
    public void setEventId(Long eventId) { this.eventId = eventId; }
    public String getAttendeeName() { return attendeeName; }
    public void setAttendeeName(String attendeeName) { this.attendeeName = attendeeName; }
    public String getAttendeeEmail() { return attendeeEmail; }
    public void setAttendeeEmail(String attendeeEmail) { this.attendeeEmail = attendeeEmail; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public LocalDate getRegistrationDate() { return registrationDate; }
    public void setRegistrationDate(LocalDate registrationDate) { this.registrationDate = registrationDate; }
    public Registration.RegistrationStatus getRegistrationStatus() { return registrationStatus; }
    public void setRegistrationStatus(Registration.RegistrationStatus registrationStatus) { this.registrationStatus = registrationStatus; }
    public String getSessionSelection() { return sessionSelection; }
    public void setSessionSelection(String sessionSelection) { this.sessionSelection = sessionSelection; }
}
