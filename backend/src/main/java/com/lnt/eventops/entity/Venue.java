package com.lnt.eventops.entity;

import javax.persistence.*;
import javax.validation.constraints.*;

/**
 * Venue master: a physical location that can host many sessions at different times.
 */
@Entity
@Table(name = "venue")
public class Venue {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "venue_id")
    private Long venueId;

    @NotBlank(message = "Venue code is required")
    @Size(max = 20, message = "Venue code must be at most 20 characters")
    @Column(name = "venue_code", unique = true, nullable = false)
    private String venueCode;

    @NotBlank(message = "Venue name is required")
    @Size(max = 120, message = "Venue name must be at most 120 characters")
    @Column(name = "venue_name", nullable = false)
    private String venueName;

    @Size(max = 200)
    @Column(name = "address")
    private String address;

    @Size(max = 80)
    @Column(name = "city")
    private String city;

    @NotNull(message = "Capacity is required")
    @Min(value = 1, message = "Capacity must be at least 1")
    @Column(name = "capacity", nullable = false)
    private Integer capacity;

    @Size(max = 300)
    @Column(name = "facilities")
    private String facilities;

    public Venue() {}

    public Venue(String venueCode, String venueName, String address, String city,
                 Integer capacity, String facilities) {
        this.venueCode = venueCode;
        this.venueName = venueName;
        this.address = address;
        this.city = city;
        this.capacity = capacity;
        this.facilities = facilities;
    }

    // ----- getters / setters -----
    public Long getVenueId() { return venueId; }
    public void setVenueId(Long venueId) { this.venueId = venueId; }
    public String getVenueCode() { return venueCode; }
    public void setVenueCode(String venueCode) { this.venueCode = venueCode; }
    public String getVenueName() { return venueName; }
    public void setVenueName(String venueName) { this.venueName = venueName; }
    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }
    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }
    public Integer getCapacity() { return capacity; }
    public void setCapacity(Integer capacity) { this.capacity = capacity; }
    public String getFacilities() { return facilities; }
    public void setFacilities(String facilities) { this.facilities = facilities; }
}
