<?php
if ($_SERVER["REQUEST_METHOD"] == "POST") {
    // Sanitize inputs
    $name = htmlspecialchars(strip_tags($_POST['name']));
    $email = filter_var($_POST['email'], FILTER_SANITIZE_EMAIL);
    $subject = htmlspecialchars(strip_tags($_POST['subject']));
    $message = htmlspecialchars(strip_tags($_POST['message']));

    // Set email destination
    $to = "info@kibu.edu.ng"; // 👈 Replace with your actual university email
    $headers = "From: $email" . "\r\n" .
               "Reply-To: $email" . "\r\n" .
               "Content-Type: text/plain; charset=UTF-8" . "\r\n";

    // Compose the message
    $fullMessage = "You have a new message from KIBU website:\n\n";
    $fullMessage .= "Name: $name\n";
    $fullMessage .= "Email: $email\n";
    $fullMessage .= "Subject: $subject\n\n";
    $fullMessage .= "Message:\n$message";

    // Send the email
    if (mail($to, "KIBU Website Contact: $subject", $fullMessage, $headers)) {
        // Return success response
        echo "success";
    } else {
        // Return error response
        echo "error";
    }
}
?>
