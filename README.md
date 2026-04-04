# ⚡ Testify — Online Quiz Platform

> A modern, dark-themed online quiz platform with user authentication, admin panel, quiz engine, and result tracking.

---

## 

<<<<<<< Updated upstream
><img width="1919" height="906" alt="image" src="https://github.com/user-attachments/assets/9574288d-61b4-41a7-9d46-2055aaca363a" />
=======
> ![alt text](image.png)
>>>>>>> Stashed changes

---

## ✨ Features

### 👤 User
- Register & Login securely
- Browse quiz categories
- Take timed quizzes (10 questions per round)
- See correct/wrong answers in real time
- View score with animated result card
- Track full quiz history

### 🛡️ Admin
- Secure admin login
- Dashboard with stats (users, attempts, avg score)
- Add new quiz questions with 4 options
- Set difficulty level (Easy / Medium / Hard)
- Add new categories
- Delete questions
- View ALL users' quiz results

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | HTML5, CSS3, JavaScript (Vanilla) |
| Backend | PHP 8.2 |
| Database | MySQL 8.0 |
| Server | Apache (XAMPP) |
| Fonts | Google Fonts — Syne, DM Sans |

---

## ⚙️ Installation & Setup

### Prerequisites
- [XAMPP](https://www.apachefriends.org/) (Apache + PHP)
- [MySQL](https://dev.mysql.com/downloads/) (8.0+)
- [MySQL Workbench](https://www.mysql.com/products/workbench/) _(optional)_

---

### Step 1 — Clone the Repository
```bash
git clone https://github.com/your-username/testify.git
```

### Step 2 — Move to XAMPP folder
Copy the `testify` folder to:
```
C:\xampp\htdocs\testify\
```

### Step 3 — Setup Database
Open **MySQL Workbench** or **phpMyAdmin** and run:
```sql
CREATE DATABASE testify;
USE testify;
```
Then import the `database.sql` file provided in the project.

### Step 4 — Configure Database Connection
Open `api/config.php` and update with your MySQL credentials:
```php
define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', 'your_password');  // your MySQL password
define('DB_NAME', 'testify');
```

### Step 5 — Start Apache in XAMPP
- Open XAMPP Control Panel
- Click **Start** next to **Apache**
- Make sure MySQL service is running

### Step 6 — Open in Browser
```
http://localhost/testify/
```

---

## 🔐 Default Login Credentials

| Role | Username | Password |
|------|----------|----------|
| Admin | admin | admin123 |

> ⚠️ Change the admin password after first login!

---

## 📁 Project Structure

```
testify/
│
├── index.html          ← Main frontend (Single Page App)
├── style.css           ← All styles (dark theme)
├── app.js              ← Frontend JavaScript logic
├── database.sql        ← MySQL schema + sample data
├── README.md           ← You are here!
│
└── api/
    ├── config.php      ← Database connection
    ├── auth.php        ← Login / Register / Logout
    └── quiz.php        ← Questions & Results API
```

---

## 🗄️ Database Schema

```
users       → id, username, email, password, role, created_at
categories  → id, name, description, created_at
questions   → id, category_id, question, option_a/b/c/d, correct_answer, difficulty
results     → id, user_id, category_id, total_questions, correct_answers, score, time_taken
```

---

## 🔌 API Endpoints

### `api/auth.php`
| Action | Method | Description |
|--------|--------|-------------|
| `login` | POST | Authenticate user |
| `register` | POST | Create new account |
| `logout` | POST | End session |
| `check` | GET | Verify active session |

### `api/quiz.php`
| Action | Method | Description |
|--------|--------|-------------|
| `get_categories` | GET | List all categories |
| `get_questions` | GET | Get questions by category |
| `add_question` | POST | Admin: add question |
| `delete_question` | POST | Admin: delete question |
| `add_category` | POST | Admin: add category |
| `submit_result` | POST | Save quiz result |
| `get_user_results` | GET | Get current user's results |
| `get_all_results` | GET | Admin: all users' results |

---

## 🔒 Security
- Passwords hashed with `password_hash()` (bcrypt)
- All queries use **prepared statements** (no SQL injection)
- Admin routes protected by **server-side session check**
- XSS prevention with `htmlspecialchars` in frontend

---

## 🚀 Future Improvements
- [ ] Leaderboard page
- [ ] Quiz time limit per question
- [ ] Multiple quiz attempts tracking
- [ ] Email verification on register
- [ ] Dark/Light theme toggle
- [ ] Mobile app version

---

## 👩‍💻 Author

**Kritika**  
📧 kritikarai9794@gmail.com

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

⭐ If you found this project helpful, please give it a star on GitHub!
