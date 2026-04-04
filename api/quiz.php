<?php
require_once 'config.php';

$action = $_POST['action'] ?? $_GET['action'] ?? '';

switch ($action) {
    case 'get_categories':
        getCategories();
        break;
    case 'get_questions':
        getQuestions();
        break;
    case 'add_question':
        addQuestion();
        break;
    case 'delete_question':
        deleteQuestion();
        break;
    case 'add_category':
        addCategory();
        break;
    case 'submit_result':
        submitResult();
        break;
    case 'get_user_results':
        getUserResults();
        break;
    case 'get_all_results':
        getAllResults();
        break;
    default:
        echo json_encode(['success' => false, 'message' => 'Invalid action']);
}

function getCategories() {
    $db = getDB();
    $result = $db->query("SELECT c.*, COUNT(q.id) as question_count FROM categories c LEFT JOIN questions q ON c.id = q.category_id GROUP BY c.id ORDER BY c.name");
    $categories = [];
    while ($row = $result->fetch_assoc()) {
        $categories[] = $row;
    }
    echo json_encode(['success' => true, 'categories' => $categories]);
    $db->close();
}

function getQuestions() {
    $db = getDB();
    $category_id = $_GET['category_id'] ?? 0;

    if ($category_id) {
        $stmt = $db->prepare("SELECT q.*, c.name as category_name FROM questions q LEFT JOIN categories c ON q.category_id = c.id WHERE q.category_id = ? ORDER BY RAND() LIMIT 10");
        $stmt->bind_param("i", $category_id);
        $stmt->execute();
        $result = $stmt->get_result();
    } else {
        $result = $db->query("SELECT q.*, c.name as category_name FROM questions q LEFT JOIN categories c ON q.category_id = c.id ORDER BY q.created_at DESC");
    }

    $questions = [];
    while ($row = $result->fetch_assoc()) {
        $questions[] = $row;
    }
    echo json_encode(['success' => true, 'questions' => $questions]);
    $db->close();
}

function addQuestion() {
    if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'admin') {
        echo json_encode(['success' => false, 'message' => 'Unauthorized']);
        return;
    }

    $db = getDB();
    $category_id = $_POST['category_id'] ?? 0;
    $question = trim($_POST['question'] ?? '');
    $option_a = trim($_POST['option_a'] ?? '');
    $option_b = trim($_POST['option_b'] ?? '');
    $option_c = trim($_POST['option_c'] ?? '');
    $option_d = trim($_POST['option_d'] ?? '');
    $correct_answer = strtoupper(trim($_POST['correct_answer'] ?? ''));
    $difficulty = $_POST['difficulty'] ?? 'medium';

    if (empty($question) || empty($option_a) || empty($option_b) || empty($option_c) || empty($option_d) || empty($correct_answer)) {
        echo json_encode(['success' => false, 'message' => 'All fields are required']);
        return;
    }

    $stmt = $db->prepare("INSERT INTO questions (category_id, question, option_a, option_b, option_c, option_d, correct_answer, difficulty) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
    $stmt->bind_param("isssssss", $category_id, $question, $option_a, $option_b, $option_c, $option_d, $correct_answer, $difficulty);

    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Question added successfully']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to add question']);
    }
    $db->close();
}

function deleteQuestion() {
    if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'admin') {
        echo json_encode(['success' => false, 'message' => 'Unauthorized']);
        return;
    }

    $db = getDB();
    $id = $_POST['id'] ?? 0;
    $stmt = $db->prepare("DELETE FROM questions WHERE id = ?");
    $stmt->bind_param("i", $id);

    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Question deleted']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to delete']);
    }
    $db->close();
}

function addCategory() {
    if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'admin') {
        echo json_encode(['success' => false, 'message' => 'Unauthorized']);
        return;
    }

    $db = getDB();
    $name = trim($_POST['name'] ?? '');
    $description = trim($_POST['description'] ?? '');

    if (empty($name)) {
        echo json_encode(['success' => false, 'message' => 'Category name is required']);
        return;
    }

    $stmt = $db->prepare("INSERT INTO categories (name, description) VALUES (?, ?)");
    $stmt->bind_param("ss", $name, $description);

    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Category added successfully', 'id' => $db->insert_id]);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to add category']);
    }
    $db->close();
}

function submitResult() {
    if (!isset($_SESSION['user_id'])) {
        echo json_encode(['success' => false, 'message' => 'Please login first']);
        return;
    }

    $db = getDB();
    $user_id = $_SESSION['user_id'];
    $category_id = $_POST['category_id'] ?? null;
    $total = intval($_POST['total_questions'] ?? 0);
    $correct = intval($_POST['correct_answers'] ?? 0);
    $time_taken = intval($_POST['time_taken'] ?? 0);
    $score = $total > 0 ? round(($correct / $total) * 100, 2) : 0;

    $stmt = $db->prepare("INSERT INTO results (user_id, category_id, total_questions, correct_answers, score, time_taken) VALUES (?, ?, ?, ?, ?, ?)");
    $stmt->bind_param("iiiidi", $user_id, $category_id, $total, $correct, $score, $time_taken);

    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Result saved', 'score' => $score, 'result_id' => $db->insert_id]);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to save result']);
    }
    $db->close();
}

function getUserResults() {
    if (!isset($_SESSION['user_id'])) {
        echo json_encode(['success' => false, 'message' => 'Unauthorized']);
        return;
    }

    $db = getDB();
    $user_id = $_SESSION['user_id'];
    $stmt = $db->prepare("SELECT r.*, c.name as category_name FROM results r LEFT JOIN categories c ON r.category_id = c.id WHERE r.user_id = ? ORDER BY r.taken_at DESC");
    $stmt->bind_param("i", $user_id);
    $stmt->execute();
    $result = $stmt->get_result();

    $results = [];
    while ($row = $result->fetch_assoc()) {
        $results[] = $row;
    }
    echo json_encode(['success' => true, 'results' => $results]);
    $db->close();
}

function getAllResults() {
    if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'admin') {
        echo json_encode(['success' => false, 'message' => 'Unauthorized']);
        return;
    }

    $db = getDB();
    $result = $db->query("SELECT r.*, u.username, u.email, c.name as category_name FROM results r JOIN users u ON r.user_id = u.id LEFT JOIN categories c ON r.category_id = c.id ORDER BY r.taken_at DESC");

    $results = [];
    while ($row = $result->fetch_assoc()) {
        $results[] = $row;
    }

    // Get stats
    $stats = $db->query("SELECT COUNT(DISTINCT user_id) as total_users, COUNT(*) as total_attempts, AVG(score) as avg_score FROM results")->fetch_assoc();

    echo json_encode(['success' => true, 'results' => $results, 'stats' => $stats]);
    $db->close();
}
?>
