package com.lnt.eventops.repository;

import com.lnt.eventops.entity.Venue;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface VenueRepository extends JpaRepository<Venue, Long> {
    Optional<Venue> findByVenueCodeIgnoreCase(String venueCode);
    boolean existsByVenueCodeIgnoreCase(String venueCode);
    boolean existsByVenueCodeIgnoreCaseAndVenueIdNot(String venueCode, Long venueId);
}
