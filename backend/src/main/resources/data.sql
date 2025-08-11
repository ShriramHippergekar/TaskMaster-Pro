INSERT INTO app_user (id, name, email, password) VALUES (1,'Asha Sharma','asha@example.com','password1'), (2,'Ravi Kumar','ravi@example.com','password2'), (3,'Neha Patel','neha@example.com','password3');

INSERT INTO board (id, name, description) VALUES (1,'Product','Product team board'), (2,'Engineering','Engineering sprint board'), (3,'Marketing','Marketing campaigns');

INSERT INTO task_item (id, title, description, board_id, assignee_id, done, created_at) VALUES
(1,'Design landing page','Create initial landing page design',1,1,false,'2024-08-01 10:00:00'),
(2,'Implement auth','Add JWT-based auth',2,2,false,'2024-08-02 11:00:00'),
(3,'Plan campaign','Social media campaign planning',3,3,false,'2024-08-03 12:00:00');

