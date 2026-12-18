package com.lnt.eventops.repository;

import com.lnt.eventops.entity.Registration;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface RegistrationRepository extends JpaRepository<Registration, Long> {

    List<Registration> findByEvent_EventIdOrderByAttendeeNameAsc(Long eventId);

    List<Registration> findByEvent_EventIdAndRegistrationStatus(
            Long eventId, Registration.RegistrationStatus status);

    long countByEvent_EventId(Long eventId);

    long countByEvent_EventIdAndRegistrationStatus(
            Long eventId, Registration.RegistrationStatus status);

    @Query("SELECT COUNT(r) FROM Registration r WHERE r.event.eventId = :eventId " +
           "AND r.registrationStatus = :status")
    long countActive(@Param("eventId") Long eventId,
                     @Param("status") Registration.RegistrationStatus status);
}
