<?php
/**
 * PABCLEAN - Quote Form Handler
 * This script processes the quote request form and sends an email with attachments.
 */

// --- CONFIGURATION ---
// Change this to your Hostinger email address
$to_email = "hello@pabcleanjanitorial.com"; 
$subject = "New Quote Request from PABCLEAN Website";

// --- FORM PROCESSING ---
if ($_SERVER["REQUEST_METHOD"] == "POST") {
    
    // Sanitize input data
    $first_name = filter_var($_POST['first_name'], FILTER_SANITIZE_STRING);
    $last_name = filter_var($_POST['last_name'], FILTER_SANITIZE_STRING);
    $phone = filter_var($_POST['phone'], FILTER_SANITIZE_STRING);
    $email = filter_var($_POST['email'], FILTER_SANITIZE_EMAIL);
    $service = filter_var($_POST['service'], FILTER_SANITIZE_STRING);
    $property_type = filter_var($_POST['property_type'], FILTER_SANITIZE_STRING);
    $property_size = filter_var($_POST['property_size'], FILTER_SANITIZE_STRING);
    $address = filter_var($_POST['address'], FILTER_SANITIZE_STRING);
    $message = filter_var($_POST['message'], FILTER_SANITIZE_STRING);

    // Prepare Email Content (HTML)
    $email_body = "
    <html>
    <head>
        <title>New Quote Request</title>
        <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #000; font-size: 16px; }
            .container { width: 100%; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; }
            h2 { color: #000080; border-bottom: 2px solid #000080; padding-bottom: 10px; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
            th, td { padding: 12px 10px; text-align: left; border-bottom: 1px solid #eee; }
            th { background-color: #f9f9f9; width: 40%; font-weight: bold; }
            h3 { color: #000080; margin-top: 30px; }
            .message-box { background: #f9f9f9; padding: 15px; border-radius: 5px; border-left: 4px solid #000080; }
        </style>
    </head>
    <body>
        <div class='container'>
            <h2>New Quote Request Details</h2>
            <table>
                <tr><th>Name:</th><td>$first_name $last_name</td></tr>
                <tr><th>Email:</th><td>$email</td></tr>
                <tr><th>Phone:</th><td>$phone</td></tr>
                <tr><th>Service:</th><td>$service</td></tr>
                <tr><th>Property Type:</th><td>$property_type</td></tr>
                <tr><th>Property Size:</th><td>$property_size</td></tr>
                <tr><th>Address:</th><td>$address</td></tr>
            </table>
            <h3>Additional Message:</h3>
            <div class='message-box'>
                " . nl2br($message) . "
            </div>
        </div>
    </body>
    </html>";

    // --- EMAIL SENDING WITH ATTACHMENTS ---
    $boundary = md5(time());

    // Headers
    $headers = "MIME-Version: 1.0\r\n";
    $headers .= "From: PABCLEAN Website <noreply@pabcleanjanitorial.com>\r\n"; // It's better to use a domain email
    $headers .= "Reply-To: $email\r\n";
    $headers .= "Content-Type: multipart/mixed; boundary=\"$boundary\"\r\n";

    // Message Body
    $body = "--$boundary\r\n";
    $body .= "Content-Type: text/html; charset=\"UTF-8\"\r\n";
    $body .= "Content-Transfer-Encoding: 7bit\r\n\r\n";
    $body .= $email_body . "\r\n";

    // Handle Attachments
    if (isset($_FILES['images']) && count($_FILES['images']['name']) > 0) {
        for ($i = 0; $i < count($_FILES['images']['name']); $i++) {
            if ($_FILES['images']['error'][$i] == UPLOAD_ERR_OK) {
                $file_name = $_FILES['images']['name'][$i];
                $file_size = $_FILES['images']['size'][$i];
                $file_tmp  = $_FILES['images']['tmp_name'][$i];
                $file_type = $_FILES['images']['type'][$i];

                // Check file size (limit to 5MB per file)
                if ($file_size > 5242880) continue; 

                $handle = fopen($file_tmp, "r");
                $content = fread($handle, $file_size);
                fclose($handle);
                $encoded_content = chunk_split(base64_encode($content));

                $body .= "--$boundary\r\n";
                $body .= "Content-Type: $file_type; name=\"$file_name\"\r\n";
                $body .= "Content-Disposition: attachment; filename=\"$file_name\"\r\n";
                $body .= "Content-Transfer-Encoding: base64\r\n\r\n";
                $body .= $encoded_content . "\r\n";
            }
        }
    }

    $body .= "--$boundary--";

    // Send Email
    if (mail($to_email, $subject, $body, $headers)) {
        // Success: Redirect back with success flag
        header("Location: quote.html?status=success");
        exit();
    } else {
        // Error: Redirect back with error flag
        header("Location: quote.html?status=error");
        exit();
    }
} else {
    // If accessed directly, redirect to quote page
    header("Location: quote.html");
    exit();
}
?>