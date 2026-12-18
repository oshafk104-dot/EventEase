package com.lnt.eventops.entity;

import javax.persistence.*;
import javax.validation.constraints.*;

/**
 * Registration: a single attendee sign-up for one event.
 * Cancelled registrations do not count toward active capacity.
 * Session selection (if required) is stored as free text.
 */
@Entity
@Table(name = "registration")
public class Registration {

    public enum RegistrationStatus {
        ACTIVE, CANCELLED, WAITLIST
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "registration_id")
    private Long registrationId;

    @NotNull(message = "Event is required")
    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "event_id", nullable = false)
    private Event event;

    @NotBlank(message = "Attendee name is required")
    @Size(max = 120, message = "Attendee name must be at most 120 characters")
    @Column(name = "attendee_name", nullable = false)
    private String attendeeName;

    @Email(message = "Email must be valid")
    @Size(max = 120, message = "Email must be at most 120 characters")
    @Column(name = "attendee_email")
    private String attendeeEmail;

    @Size(max = 20, message = "Phone must be at most 20 characters")
    @Column(name = "phone")
    private String phone;

    @Column(name = "registration_date")
    private java.time.LocalDate registrationDate;

    @Enumerated(EnumType.STRING)
    @Column(name = "registration_status", nullable = false)
    private RegistrationStatus registrationStatus = RegistrationStatus.ACTIVE;

    @Size(max = 300)
    @Column(name = "session_selection")
    private String sessionSelection;

    public Registration() {}

    // ----- getters / setters -----
    public Long getRegistrationId() { return registrationId; }
    public void setRegistrationId(Long registrationId) { this.registrationId = registrationId; }
    public Event getEvent() { return event; }
    public void setEvent(Event event) { this.event = event; }
    public String getAttendeeName() { return attendeeName; }
    public void setAttendeeName(String attendeeName) { this.attendeeName = attendeeName; }
    public String getAttendeeEmail() { return attendeeEmail; }
    public void setAttendeeEmail(String attendeeEmail) { this.attendeeEmail = attendeeEmail; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public java.time.LocalDate getRegistrationDate() { return registrationDate; }
    public void setRegistrationDate(java.time.LocalDate registrationDate) { this.registrationDate = registrationDate; }
    public RegistrationStatus getRegistrationStatus() { return registrationStatus; }
    public void setRegistrationStatus(RegistrationStatus registrationStatus) { this.registrationStatus = registrationStatus; }
    public String getSessionSelection() { return sessionSelection; }
    public void setSessionSelection(String sessionSelection) { this.sessionSelection = sessionSelection; }
}
