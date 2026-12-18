package com.lnt.eventops.entity;

import javax.persistence.*;
import javax.validation.constraints.*;

/**
 * Speaker directory: a person who can be assigned to many sessions.
 */
@Entity
@Table(name = "speaker")
public class Speaker {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "speaker_id")
    private Long speakerId;

    @NotBlank(message = "Speaker name is required")
    @Size(max = 120, message = "Speaker name must be at most 120 characters")
    @Column(name = "speaker_name", nullable = false)
    private String speakerName;

    @Size(max = 150)
    @Column(name = "organisation")
    private String organisation;

    @Email(message = "Email must be valid")
    @Size(max = 120, message = "Email must be at most 120 characters")
    @Column(name = "email", unique = true)
    private String email;

    @Size(max = 20, message = "Phone must be at most 20 characters")
    @Column(name = "phone")
    private String phone;

    @Size(max = 200)
    @Column(name = "expertise")
    private String expertise;

    public Speaker() {}

    // ----- getters / setters -----
    public Long getSpeakerId() { return speakerId; }
    public void setSpeakerId(Long speakerId) { this.speakerId = speakerId; }
    public String getSpeakerName() { return speakerName; }
    public void setSpeakerName(String speakerName) { this.speakerName = speakerName; }
    public String getOrganisation() { return organisation; }
    public void setOrganisation(String organisation) { this.organisation = organisation; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getExpertise() { return expertise; }
    public void setExpertise(String expertise) { this.expertise = expertise; }
}
