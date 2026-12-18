-- Fictional BMSCE-inspired campus events for local demonstrations.
-- Safe to run again. Existing records are preserved. Run after schema.sql.
USE event_ops;
START TRANSACTION;

INSERT IGNORE INTO venue (venue_code, venue_name, address, city, capacity, facilities) VALUES
 ('BMS-CR', 'Centenary Auditorium', 'BMSCE Campus, Basavanagudi', 'Bengaluru', 400, 'Stage,Projector,Audio'),
 ('BMS-CS', 'Computer Science Seminar Hall', 'BMSCE Campus, CSE Block', 'Bengaluru', 100, 'WiFi,Projector,Whiteboard'),
 ('BMS-EE', 'Electrical Innovation Lab', 'BMSCE Campus, Electrical Block', 'Bengaluru', 60, 'Workbenches,Display,WiFi'),
 ('BMS-LIB', 'Library Discussion Centre', 'BMSCE Campus, Library', 'Bengaluru', 80, 'WiFi,Display'),
 ('BMS-MECH', 'Mechanical Project Studio', 'BMSCE Campus, Mechanical Block', 'Bengaluru', 75, 'Projector,Workshop tables'),
 ('BMS-OPEN', 'Campus Exhibition Courtyard', 'BMSCE Campus, Basavanagudi', 'Bengaluru', 300, 'Stage,Audio,WiFi');

INSERT IGNORE INTO speaker (speaker_name, organisation, email, expertise) VALUES
 ('Dr. Kavya Iyer', 'BMSCE Demo Faculty', 'kavya@bmsce-demo.example', 'Machine learning'),
 ('Prof. Arvind Rao', 'BMSCE Demo Faculty', 'arvind@bmsce-demo.example', 'Embedded systems'),
 ('Dr. Nisha Kulkarni', 'BMSCE Demo Faculty', 'nisha@bmsce-demo.example', 'Sustainable engineering'),
 ('Prof. Ritu Sharma', 'BMSCE Demo Faculty', 'ritu@bmsce-demo.example', 'Product design'),
 ('Aditya Mehta', 'Campus Demo Alumni', 'aditya@bmsce-demo.example', 'Entrepreneurship'),
 ('Farah Ali', 'Campus Demo Alumni', 'farah@bmsce-demo.example', 'Cloud engineering'),
 ('Dr. Vivek Shetty', 'BMSCE Demo Faculty', 'vivek@bmsce-demo.example', 'Robotics'),
 ('Ananya Bhat', 'Campus Demo Alumni', 'ananya@bmsce-demo.example', 'Cybersecurity');

INSERT IGNORE INTO event (event_code, event_name, event_type, start_date, end_date, description, event_status, event_capacity) VALUES
 ('BMS-AI-27', 'BMSCE AI & Data Summit', 'Conference', '2027-01-12', '2027-01-13', 'Student and faculty talks on applied AI and data projects.', 'PUBLISHED', 180),
 ('BMS-ROBO-27', 'RoboVerse Robotics Workshop', 'Workshop', '2027-01-16', '2027-01-16', 'Hands-on robotics prototypes and demonstrations.', 'PUBLISHED', 60),
 ('BMS-HACK-27', 'Campus CodeSprint', 'Hackathon', '2027-01-22', '2027-01-23', 'Team coding challenge for campus developers.', 'PUBLISHED', 120),
 ('BMS-START-27', 'Founders Studio', 'Seminar', '2027-01-28', '2027-01-28', 'Alumni conversations about building a startup.', 'PUBLISHED', 90),
 ('BMS-CLOUD-27', 'Cloud Engineering Lab', 'Workshop', '2027-02-04', '2027-02-04', 'Practical cloud architecture exercises.', 'PUBLISHED', 70),
 ('BMS-GREEN-27', 'Green Campus Engineering Forum', 'Forum', '2027-02-11', '2027-02-11', 'Ideas for sustainable campus infrastructure.', 'PUBLISHED', 100),
 ('BMS-CYBER-27', 'Cyber Awareness Seminar', 'Seminar', '2027-02-18', '2027-02-18', 'Digital safety and responsible computing discussion.', 'PUBLISHED', 110),
 ('BMS-DESIGN-27', 'Design Futures Showcase', 'Exhibition', '2027-02-26', '2027-02-26', 'Student design concepts and project displays.', 'PUBLISHED', 250),
 ('BMS-MECH-27', 'Mechanical Project Review', 'Review', '2027-03-06', '2027-03-06', 'Prototype feedback for mechanical project teams.', 'DRAFT', 75),
 ('BMS-ALUM-27', 'BMSCE Alumni Connect', 'Town Hall', '2027-03-13', '2027-03-13', 'Campus alumni networking and mentoring.', 'PUBLISHED', 200);

INSERT INTO session (event_id, venue_id, speaker_id, session_title, start_date_time, end_date_time, session_capacity)
SELECT e.event_id, v.venue_id, p.speaker_id, x.title,
       CONCAT(e.start_date, ' 10:00:00'), CONCAT(e.start_date, ' 11:00:00'), v.capacity
FROM (
 SELECT 'BMS-AI-27' code, 'BMS-CR' venue, 'kavya@bmsce-demo.example' speaker, 'Applied AI keynote' title
 UNION ALL SELECT 'BMS-ROBO-27', 'BMS-EE', 'vivek@bmsce-demo.example', 'Robotics prototyping'
 UNION ALL SELECT 'BMS-HACK-27', 'BMS-CS', 'farah@bmsce-demo.example', 'CodeSprint kickoff'
 UNION ALL SELECT 'BMS-START-27', 'BMS-LIB', 'aditya@bmsce-demo.example', 'From idea to startup'
 UNION ALL SELECT 'BMS-CLOUD-27', 'BMS-CS', 'farah@bmsce-demo.example', 'Cloud architecture lab'
 UNION ALL SELECT 'BMS-GREEN-27', 'BMS-CR', 'nisha@bmsce-demo.example', 'Sustainable campus systems'
 UNION ALL SELECT 'BMS-CYBER-27', 'BMS-CS', 'ananya@bmsce-demo.example', 'Digital safety fundamentals'
 UNION ALL SELECT 'BMS-DESIGN-27', 'BMS-OPEN', 'ritu@bmsce-demo.example', 'Design showcase opening'
 UNION ALL SELECT 'BMS-MECH-27', 'BMS-MECH', 'arvind@bmsce-demo.example', 'Prototype review'
 UNION ALL SELECT 'BMS-ALUM-27', 'BMS-CR', 'aditya@bmsce-demo.example', 'Alumni mentoring circle'
) x
JOIN event e ON e.event_code = x.code
JOIN venue v ON v.venue_code = x.venue
JOIN speaker p ON p.email = x.speaker
LEFT JOIN session existing ON existing.event_id = e.event_id AND existing.session_title = x.title
WHERE existing.session_id IS NULL;

-- Demo attendees use reserved .example addresses. Each event gets 12 registrations.
INSERT INTO registration (event_id, attendee_name, attendee_email, registration_date, registration_status, session_selection)
SELECT e.event_id, n.person, CONCAT('student', n.num, '@bmsce-demo.example'),
       DATE_SUB(e.start_date, INTERVAL n.num DAY),
       CASE WHEN n.num = 12 THEN 'WAITLIST' WHEN n.num = 11 THEN 'CANCELLED' ELSE 'ACTIVE' END,
       s.session_title
FROM event e
JOIN (
 SELECT 1 num, 'Aarohi Rao' person UNION ALL SELECT 2, 'Vihaan Kumar'
 UNION ALL SELECT 3, 'Isha Nair' UNION ALL SELECT 4, 'Rahul Bhat'
 UNION ALL SELECT 5, 'Megha Reddy' UNION ALL SELECT 6, 'Advik Shah'
 UNION ALL SELECT 7, 'Sneha Pai' UNION ALL SELECT 8, 'Rohan Das'
 UNION ALL SELECT 9, 'Anika Jain' UNION ALL SELECT 10, 'Dev Menon'
 UNION ALL SELECT 11, 'Pooja Hegde' UNION ALL SELECT 12, 'Kabir Sethi'
) n
JOIN (SELECT event_id, MIN(session_id) first_id FROM session GROUP BY event_id) first_session
  ON first_session.event_id = e.event_id
JOIN session s ON s.session_id = first_session.first_id
LEFT JOIN registration existing ON existing.event_id = e.event_id
  AND existing.attendee_email = CONCAT('student', n.num, '@bmsce-demo.example')
WHERE e.event_code IN ('BMS-AI-27','BMS-ROBO-27','BMS-HACK-27','BMS-START-27','BMS-CLOUD-27',
 'BMS-GREEN-27','BMS-CYBER-27','BMS-DESIGN-27','BMS-MECH-27','BMS-ALUM-27')
 AND existing.registration_id IS NULL;
COMMIT;
