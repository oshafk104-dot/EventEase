-- ============================================================================
-- Demo data for the Event Operations Portal (event_ops)
-- Run AFTER schema.sql on a clean database. These are fictional records.
-- Upcoming event dates are set for 2027 so they remain visible in the dashboard.
-- ============================================================================
USE event_ops;

INSERT INTO venue (venue_id, venue_code, venue_name, address, city, capacity, facilities) VALUES
  (1, 'BLR-HALL-A', 'LNT Main Hall', 'LNT Campus, North Wing', 'Bengaluru', 250, 'Projector,WiFi,Stage,Audio'),
  (2, 'BLR-SEMINAR', 'Innovation Seminar Room', 'LNT Campus, North Wing', 'Bengaluru', 90, 'Whiteboard,WiFi,Video conferencing'),
  (3, 'CHN-AUD-01', 'Chennai Auditorium', 'LNT Campus, Main Block', 'Chennai', 500, 'PA System,Projector,Stage'),
  (4, 'MUM-LAB-01', 'Mumbai Design Lab', 'LNT Campus, West Wing', 'Mumbai', 60, 'Workshop tables,WiFi,Display');

INSERT INTO event (event_id, event_code, event_name, event_type, start_date, end_date, description, event_status, event_capacity) VALUES
  (1, 'CONF-2027', 'LNT Technology & Infrastructure Summit', 'Conference', '2027-01-20', '2027-01-21', 'Two-day internal summit on digital delivery, engineering, and project operations.', 'PUBLISHED', 250),
  (2, 'SAFE-2027', 'Safer Sites Workshop', 'Workshop', '2027-01-25', '2027-01-25', 'Practical safety workshop for project and site teams.', 'PUBLISHED', 90),
  (3, 'ESG-2027', 'Sustainable Infrastructure Forum', 'Forum', '2027-02-10', '2027-02-11', 'Planning forum on sustainable materials and infrastructure.', 'DRAFT', 180),
  (4, 'TOWN-2027', 'Construction Operations Town Hall', 'Town Hall', '2027-03-05', '2027-03-05', 'Quarterly operations update and cross-team discussion.', 'PUBLISHED', 500);

INSERT INTO speaker (speaker_id, speaker_name, organisation, email, phone, expertise) VALUES
  (1, 'Dr. Anita Rao', 'LNT Construction', 'anita.rao@example.com', '+91-90000-10001', 'Digital construction and AI'),
  (2, 'Rajesh Kumar', 'LNT Construction', 'rajesh.kumar@example.com', '+91-90000-20002', 'Structural engineering'),
  (3, 'Priya Menon', 'LNT Construction', 'priya.menon@example.com', '+91-90000-30003', 'Site safety and compliance'),
  (4, 'Karthik Iyer', 'LNT Construction', 'karthik.iyer@example.com', '+91-90000-40004', 'Sustainable materials'),
  (5, 'Aisha Fernandes', 'LNT Construction', 'aisha.fernandes@example.com', '+91-90000-50005', 'Project operations');

INSERT INTO session (session_id, event_id, venue_id, speaker_id, session_title, start_date_time, end_date_time, session_capacity) VALUES
  (1, 1, 1, 1, 'Opening keynote: Building the digital project site', '2027-01-20 09:00:00', '2027-01-20 10:00:00', 250),
  (2, 1, 2, 2, 'Engineering delivery: From design to site', '2027-01-20 10:30:00', '2027-01-20 11:30:00', 90),
  (3, 2, 3, 3, 'Safer Sites: Practical risk reviews', '2027-01-25 09:30:00', '2027-01-25 11:00:00', 90),
  (4, 3, 2, 4, 'Lower-carbon materials in practice', '2027-02-10 10:00:00', '2027-02-10 11:00:00', 90),
  (5, 3, 4, 5, 'Making sustainability measurable', '2027-02-10 11:30:00', '2027-02-10 12:30:00', 60),
  (6, 4, 3, 1, 'Operations town hall and Q&A', '2027-03-05 10:00:00', '2027-03-05 11:30:00', 500);

INSERT INTO registration (registration_id, event_id, attendee_name, attendee_email, phone, registration_date, registration_status, session_selection) VALUES
  (1, 1, 'Aarav Sharma', 'aarav.sharma@example.com', '+91-91000-00001', '2026-12-01', 'ACTIVE', 'Opening keynote'),
  (2, 1, 'Meera Nair', 'meera.nair@example.com', '+91-91000-00002', '2026-12-02', 'ACTIVE', 'Opening keynote, Engineering delivery'),
  (3, 1, 'Arjun Patel', 'arjun.patel@example.com', '+91-91000-00003', '2026-12-03', 'ACTIVE', 'Engineering delivery'),
  (4, 1, 'Ishita Das', 'ishita.das@example.com', '+91-91000-00004', '2026-12-04', 'ACTIVE', 'Opening keynote'),
  (5, 1, 'Kabir Rao', 'kabir.rao@example.com', '+91-91000-00005', '2026-12-05', 'ACTIVE', 'Opening keynote'),
  (6, 1, 'Sana Khan', 'sana.khan@example.com', '+91-91000-00006', '2026-12-06', 'ACTIVE', 'Engineering delivery'),
  (7, 1, 'Rohan Gupta', 'rohan.gupta@example.com', '+91-91000-00007', '2026-12-07', 'CANCELLED', 'Opening keynote'),
  (8, 1, 'Diya Thomas', 'diya.thomas@example.com', '+91-91000-00008', '2026-12-08', 'WAITLIST', 'Opening keynote'),
  (9, 2, 'Nikhil Bose', 'nikhil.bose@example.com', '+91-91000-00009', '2026-12-09', 'ACTIVE', 'Safer Sites workshop'),
  (10, 2, 'Tara Reddy', 'tara.reddy@example.com', '+91-91000-00010', '2026-12-10', 'ACTIVE', 'Safer Sites workshop'),
  (11, 3, 'Vikram Joshi', 'vikram.joshi@example.com', '+91-91000-00011', '2026-12-11', 'ACTIVE', 'Lower-carbon materials'),
  (12, 3, 'Ananya Sen', 'ananya.sen@example.com', '+91-91000-00012', '2026-12-12', 'ACTIVE', 'Making sustainability measurable'),
  (13, 4, 'Devika Pillai', 'devika.pillai@example.com', '+91-91000-00013', '2026-12-13', 'ACTIVE', 'Operations town hall and Q&A');
