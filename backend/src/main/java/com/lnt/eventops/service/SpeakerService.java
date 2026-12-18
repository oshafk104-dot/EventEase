package com.lnt.eventops.service;

import com.lnt.eventops.entity.Speaker;
import com.lnt.eventops.exception.BusinessRuleException;
import com.lnt.eventops.exception.ResourceNotFoundException;
import com.lnt.eventops.repository.SessionRepository;
import com.lnt.eventops.repository.SpeakerRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class SpeakerService {

    private final SpeakerRepository speakerRepository;
    private final SessionRepository sessionRepository;

    public SpeakerService(SpeakerRepository speakerRepository, SessionRepository sessionRepository) {
        this.speakerRepository = speakerRepository;
        this.sessionRepository = sessionRepository;
    }

    public List<Speaker> findAll() {
        return speakerRepository.findAll();
    }

    public List<Speaker> search(String name) {
        if (name != null && !name.isBlank()) {
            return speakerRepository.findAll().stream()
                    .filter(s -> s.getSpeakerName() != null &&
                            s.getSpeakerName().toLowerCase().contains(name.toLowerCase()))
                    .collect(Collectors.toList());
        }
        return speakerRepository.findAll();
    }

    public Speaker findById(Long id) {
        return speakerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Speaker not found with id " + id));
    }

    public Speaker create(Speaker speaker) {
        if (speaker.getEmail() != null && !speaker.getEmail().isBlank()
                && speakerRepository.existsByEmailIgnoreCase(speaker.getEmail())) {
            throw new BusinessRuleException(
                    "Speaker email '" + speaker.getEmail() + "' already exists");
        }
        return speakerRepository.save(speaker);
    }

    public Speaker update(Long id, Speaker updated) {
        Speaker existing = findById(id);
        if (updated.getEmail() != null && !updated.getEmail().isBlank()
                && !updated.getEmail().equalsIgnoreCase(existing.getEmail())
                && speakerRepository.existsByEmailIgnoreCaseAndSpeakerIdNot(updated.getEmail(), id)) {
            throw new BusinessRuleException(
                    "Speaker email '" + updated.getEmail() + "' already exists");
        }
        existing.setSpeakerName(updated.getSpeakerName());
        existing.setOrganisation(updated.getOrganisation());
        existing.setEmail(updated.getEmail());
        existing.setPhone(updated.getPhone());
        existing.setExpertise(updated.getExpertise());
        return speakerRepository.save(existing);
    }

    public void delete(Long id) {
        Speaker existing = findById(id);
        long used = sessionRepository.countBySpeaker_SpeakerId(id);
        if (used > 0) {
            throw new BusinessRuleException(
                    "Speaker cannot be deleted: " + used + " session(s) are assigned to them");
        }
        speakerRepository.delete(existing);
    }
}
