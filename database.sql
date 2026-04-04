-- ============================================
-- ONLINE QUIZ PLATFORM - DATABASE SETUP
-- ============================================

CREATE DATABASE IF NOT EXISTS quiz_platform;
USE quiz_platform;

-- Users Table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('user', 'admin') DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Quiz Categories
CREATE TABLE IF NOT EXISTS categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Questions Table
CREATE TABLE IF NOT EXISTS questions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    category_id INT,
    question TEXT NOT NULL,
    option_a VARCHAR(255) NOT NULL,
    option_b VARCHAR(255) NOT NULL,
    option_c VARCHAR(255) NOT NULL,
    option_d VARCHAR(255) NOT NULL,
    correct_answer ENUM('A','B','C','D') NOT NULL,
    difficulty ENUM('easy','medium','hard') DEFAULT 'medium',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
);

-- Quiz Results Table
CREATE TABLE IF NOT EXISTS results (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    category_id INT,
    total_questions INT NOT NULL,
    correct_answers INT NOT NULL,
    score DECIMAL(5,2) NOT NULL,
    time_taken INT DEFAULT 0 COMMENT 'in seconds',
    taken_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
);

-- ============================================
-- SEED DATA
-- ============================================

-- Default Admin User (password: admin123)
INSERT INTO users (username, email, password, role) VALUES
('admin', 'admin@quizapp.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin');

-- Sample Categories
INSERT INTO categories (name, description) VALUES
('General Knowledge', 'Test your general knowledge across various topics'),
('Science', 'Questions about physics, chemistry, biology and more'),
('Mathematics', 'Test your math skills from basic to advanced'),
('History', 'Questions about world history and events'),
('Technology', 'Questions about computers, internet, and tech');

-- Sample Questions - General Knowledge
INSERT INTO questions (category_id, question, option_a, option_b, option_c, option_d, correct_answer, difficulty) VALUES
(1, 'What is the capital of France?', 'London', 'Berlin', 'Paris', 'Madrid', 'C', 'easy'),
(1, 'How many continents are there on Earth?', '5', '6', '7', '8', 'C', 'easy'),
(1, 'Which planet is known as the Red Planet?', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'B', 'easy'),
(1, 'What is the largest ocean on Earth?', 'Atlantic Ocean', 'Indian Ocean', 'Arctic Ocean', 'Pacific Ocean', 'D', 'easy'),
(1, 'Who wrote Romeo and Juliet?', 'Charles Dickens', 'William Shakespeare', 'Jane Austen', 'Mark Twain', 'B', 'medium');

-- Sample Questions - Science
INSERT INTO questions (category_id, question, option_a, option_b, option_c, option_d, correct_answer, difficulty) VALUES
(2, 'What is the chemical symbol for water?', 'WA', 'H2O', 'HO', 'W2H', 'B', 'easy'),
(2, 'What is the speed of light?', '200,000 km/s', '250,000 km/s', '300,000 km/s', '350,000 km/s', 'C', 'medium'),
(2, 'What is the powerhouse of the cell?', 'Nucleus', 'Ribosome', 'Golgi body', 'Mitochondria', 'D', 'easy'),
(2, 'What gas do plants absorb from the atmosphere?', 'Oxygen', 'Nitrogen', 'Carbon Dioxide', 'Hydrogen', 'C', 'easy'),
(2, 'What is the atomic number of Carbon?', '4', '6', '8', '12', 'B', 'medium');

-- Sample Questions - Mathematics
INSERT INTO questions (category_id, question, option_a, option_b, option_c, option_d, correct_answer, difficulty) VALUES
(3, 'What is 15% of 200?', '25', '30', '35', '40', 'B', 'easy'),
(3, 'What is the value of Pi (approximately)?', '3.14', '3.16', '3.12', '3.18', 'A', 'easy'),
(3, 'What is the square root of 144?', '11', '12', '13', '14', 'B', 'easy'),
(3, 'Solve: 2x + 5 = 15. What is x?', '4', '5', '6', '7', 'B', 'medium'),
(3, 'What is 2 to the power of 10?', '512', '1024', '2048', '256', 'B', 'medium');

-- Sample Questions - Technology
INSERT INTO questions (category_id, question, option_a, option_b, option_c, option_d, correct_answer, difficulty) VALUES
(5, 'What does HTML stand for?', 'Hyper Text Markup Language', 'High Tech Modern Language', 'Hyper Transfer Markup Language', 'Home Tool Markup Language', 'A', 'easy'),
(5, 'Who founded Microsoft?', 'Steve Jobs', 'Mark Zuckerberg', 'Bill Gates', 'Elon Musk', 'C', 'easy'),
(5, 'What does CSS stand for?', 'Computer Style Sheets', 'Cascading Style Sheets', 'Creative Style Sheets', 'Colorful Style Sheets', 'B', 'easy'),
(5, 'What is the full form of URL?', 'Uniform Resource Locator', 'Universal Reference Link', 'Unique Resource Locator', 'Uniform Reference Language', 'A', 'medium'),
(5, 'Which language is used for web styling?', 'Java', 'Python', 'CSS', 'C++', 'C', 'easy');
