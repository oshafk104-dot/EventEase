-- Optional, fictional event for the Today workflow. Safe to run again.
USE event_ops;
INSERT INTO event (event_code, event_name, event_type, start_date, end_date, description, event_status, event_capacity)
VALUES ('EE-TODAY-DEMO', 'EventEase Campus Open Day', 'Workshop', CURDATE(), CURDATE(),
        'Fictional BMSCE demonstration event for exploring the student registration workflow.', 'PUBLISHED', 100)
ON DUPLICATE KEY UPDATE start_date = CURDATE(), end_date = CURDATE();
