-- EasyBook database for MySQL 8 / MariaDB 10.4+ (XAMPP)
-- Optional: the Spring Boot app creates the database, the tables and the demo data by itself
-- (createDatabaseIfNotExist=true, spring.jpa.hibernate.ddl-auto=update, DataSeeder).
-- Run this script to set everything up by hand, or to reset the data:
--   C:\xampp\mysql\bin\mysql.exe -u root < database\easybook.sql

DROP DATABASE IF EXISTS easybook_db;
CREATE DATABASE easybook_db CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE easybook_db;

-- Passengers and admins (entity: User)
CREATE TABLE users (
  id            BIGINT       NOT NULL AUTO_INCREMENT,
  full_name     VARCHAR(80)  NOT NULL,
  phone         VARCHAR(10)  NOT NULL,
  email         VARCHAR(120) NOT NULL,
  password_hash VARCHAR(100) NOT NULL,          -- BCrypt hash, never plain text
  role          ENUM('ADMIN','PASSENGER') NOT NULL,
  created_at    DATETIME(6)  NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uk_users_email (email)
) ENGINE=InnoDB;

-- Bus routes (entity: Route)
CREATE TABLE routes (
  id          BIGINT       NOT NULL AUTO_INCREMENT,
  origin      VARCHAR(50)  NOT NULL,
  destination VARCHAR(50)  NOT NULL,
  departures  VARCHAR(200) NOT NULL,              -- e.g. '06:00, 13:00'
  price       INT          NOT NULL,              -- RWF per seat
  PRIMARY KEY (id),
  UNIQUE KEY uk_routes_origin_destination (origin, destination),
  CONSTRAINT ck_routes_price CHECK (price BETWEEN 500 AND 50000)
) ENGINE=InnoDB;

-- Tickets (entity: Booking) - many bookings per user, many bookings per route
CREATE TABLE bookings (
  id             BIGINT      NOT NULL AUTO_INCREMENT,
  user_id        BIGINT      NOT NULL,
  route_id       BIGINT      NOT NULL,
  travel_date    DATE        NOT NULL,
  departure_time VARCHAR(5)  NOT NULL,
  seats          INT         NOT NULL,
  total_price    INT         NOT NULL,
  created_at     DATETIME(6) NOT NULL,
  PRIMARY KEY (id),
  CONSTRAINT fk_bookings_user  FOREIGN KEY (user_id)  REFERENCES users (id),
  CONSTRAINT fk_bookings_route FOREIGN KEY (route_id) REFERENCES routes (id)
) ENGINE=InnoDB;

-- Messages from the Contact page (entity: ContactMessage)
CREATE TABLE contact_messages (
  id      BIGINT        NOT NULL AUTO_INCREMENT,
  name    VARCHAR(80)   NOT NULL,
  email   VARCHAR(120)  NOT NULL,
  text    VARCHAR(2000) NOT NULL,
  sent_at DATETIME(6)   NOT NULL,
  PRIMARY KEY (id)
) ENGINE=InnoDB;

-- Demo accounts: admin@easybook.rw / admin123  and  passenger@easybook.rw / pass123
INSERT INTO users (full_name, phone, email, password_hash, role, created_at) VALUES
  ('EasyBook Admin', '0788123456', 'admin@easybook.rw',     '$2a$10$lv6lu.rYNiau2AzKdPdLWegf84J5.p.LjunksygJ2MPdROFYgVel2', 'ADMIN',     NOW()),
  ('Demo Passenger', '0788000111', 'passenger@easybook.rw', '$2a$10$u9BxjaR02CLWIubGICVHm.SOzmkZ3L1ur39jX2PWrGHx2JNPBPuIq', 'PASSENGER', NOW());

INSERT INTO routes (origin, destination, departures, price) VALUES
  ('Kigali', 'Huye',    '06:00, 13:00', 3000),
  ('Kigali', 'Musanze', '07:00, 15:00', 3500),
  ('Kigali', 'Rubavu',  '06:30, 16:00', 4500);

-- One sample booking for the demo passenger (3 days from today)
INSERT INTO bookings (user_id, route_id, travel_date, departure_time, seats, total_price, created_at) VALUES
  (2, 1, CURDATE() + INTERVAL 3 DAY, '06:00', 2, 6000, NOW());
