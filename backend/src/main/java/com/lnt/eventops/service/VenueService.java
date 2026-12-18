package com.lnt.eventops.service;

import com.lnt.eventops.entity.Venue;
import com.lnt.eventops.exception.BusinessRuleException;
import com.lnt.eventops.exception.ResourceNotFoundException;
import com.lnt.eventops.repository.SessionRepository;
import com.lnt.eventops.repository.VenueRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class VenueService {

    private final VenueRepository venueRepository;
    private final SessionRepository sessionRepository;

    public VenueService(VenueRepository venueRepository, SessionRepository sessionRepository) {
        this.venueRepository = venueRepository;
        this.sessionRepository = sessionRepository;
    }

    public List<Venue> findAll() {
        return venueRepository.findAll();
    }

    public List<Venue> search(String city, String code) {
        if (code != null && !code.isBlank()) {
            return venueRepository.findByVenueCodeIgnoreCase(code)
                    .map(List::of).orElseGet(List::of);
        }
        if (city != null && !city.isBlank()) {
            // simple case-insensitive city filter
            return venueRepository.findAll().stream()
                    .filter(v -> v.getCity() != null &&
                            v.getCity().toLowerCase().contains(city.toLowerCase()))
                    .collect(Collectors.toList());
        }
        return venueRepository.findAll();
    }

    public Venue findById(Long id) {
        return venueRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Venue not found with id " + id));
    }

    public Venue create(Venue venue) {
        if (venueRepository.existsByVenueCodeIgnoreCase(venue.getVenueCode())) {
            throw new BusinessRuleException(
                    "Venue code '" + venue.getVenueCode() + "' already exists");
        }
        return venueRepository.save(venue);
    }

    public Venue update(Long id, Venue updated) {
        Venue existing = findById(id);
        if (!existing.getVenueCode().equalsIgnoreCase(updated.getVenueCode())
                && venueRepository.existsByVenueCodeIgnoreCaseAndVenueIdNot(updated.getVenueCode(), id)) {
            throw new BusinessRuleException(
                    "Venue code '" + updated.getVenueCode() + "' already exists");
        }
        existing.setVenueCode(updated.getVenueCode());
        existing.setVenueName(updated.getVenueName());
        existing.setAddress(updated.getAddress());
        existing.setCity(updated.getCity());
        existing.setCapacity(updated.getCapacity());
        existing.setFacilities(updated.getFacilities());
        return venueRepository.save(existing);
    }

    public void delete(Long id) {
        Venue existing = findById(id);
        long used = sessionRepository.countByVenue_VenueId(id);
        if (used > 0) {
            throw new BusinessRuleException(
                    "Venue cannot be deleted: " + used + " session(s) are scheduled here");
        }
        venueRepository.delete(existing);
    }
}
