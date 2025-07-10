<?php
// Enable error reporting for debugging
error_reporting(E_ALL);
ini_set('display_errors', 1);

// =============================
// DB connection
// =============================
$host = "localhost";
$dbname = "kibu_portal"; // Your DB name in phpMyAdmin
$username = "root";      // Default XAMPP username
$password = "";          // Default XAMPP password (empty)

// Attempt DB connection
try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    // Uncomment for testing connection
    // echo "✅ Connected to database<br>";
} catch (PDOException $e) {
    die("❌ Database connection failed: " . $e->getMessage());
}

// =============================
// Handle form submission
// =============================
if ($_SERVER["REQUEST_METHOD"] === "POST") {
    // Sanitize and validate inputs
    $surname = htmlspecialchars(trim($_POST['surname']));
    $firstname = htmlspecialchars(trim($_POST['firstname']));
    $middlename = htmlspecialchars(trim($_POST['middlename']));
    $gender = htmlspecialchars($_POST['gender']);
    $dob = htmlspecialchars($_POST['dob']);
    $email = filter_var($_POST['email'], FILTER_SANITIZE_EMAIL);
    $phone = htmlspecialchars($_POST['phone']);
    $address = htmlspecialchars(trim($_POST['address']));
    $program = htmlspecialchars($_POST['program']);
    $level = htmlspecialchars($_POST['level']);
    $qualification = htmlspecialchars(trim($_POST['qualification']));
    $referee = htmlspecialchars(trim($_POST['referee']));
    $referee_phone = htmlspecialchars($_POST['referee_phone']);

    // =============================
    // Handle passport upload
    // =============================
    $uploadDir = "uploads/passports/";
    if (!is_dir($uploadDir)) {
        mkdir($uploadDir, 0777, true);
    }

    $passport = $_FILES['passport'];
    $passportName = time() . "_" . basename($passport['name']);
    $targetFile = $uploadDir . $passportName;

    if (!move_uploaded_file($passport['tmp_name'], $targetFile)) {
        die("❌ Failed to upload passport photo.");
    }

    // =============================
    // Insert data into DB
    // =============================
    try {
        $stmt = $pdo->prepare("
            INSERT INTO applicants 
            (surname, firstname, middlename, gender, dob, email, phone, address, program, level, qualification, referee, referee_phone, passport_photo, created_at) 
            VALUES 
            (:surname, :firstname, :middlename, :gender, :dob, :email, :phone, :address, :program, :level, :qualification, :referee, :referee_phone, :passport_photo, NOW())
        ");

        $stmt->execute([
            ':surname' => $surname,
            ':firstname' => $firstname,
            ':middlename' => $middlename,
            ':gender' => $gender,
            ':dob' => $dob,
            ':email' => $email,
            ':phone' => $phone,
            ':address' => $address,
            ':program' => $program,
            ':level' => $level,
            ':qualification' => $qualification,
            ':referee' => $referee,
            ':referee_phone' => $referee_phone,
            ':passport_photo' => $passportName
        ]);

        echo "✅ Application submitted successfully!";
    } catch (PDOException $e) {
        die("❌ Error saving application: " . $e->getMessage());
    }
} else {
    die("❌ Invalid request method.");
}
?>
