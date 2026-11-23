<?php
date_default_timezone_set('Africa/Kigali');
?>
<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>EasyBook - Server Time</title>
    <link rel="stylesheet" href="css/style.css">
</head>

<body>

    <header>
        <a href="index.html" class="logo">Easy<span>Book</span></a>
        <nav>
            <a href="index.html">Home</a>
            <a href="about.html">About</a>
            <a href="contact.html">Contact</a>
            <a href="login.html">Login</a>
            <a href="register.html">Register</a>
        </nav>
    </header>

    <main>
        <section class="card">
            <h1>Server Date and Time</h1>
            <p>Date: <?php echo date('l, j F Y'); ?></p>
            <p>Time: <?php echo date('H:i:s'); ?></p>
        </section>
    </main>

    <footer>
        <p>&copy; 2026 EasyBook. All rights reserved.</p>
    </footer>

    <script src="js/app.js"></script>

</body>

</html>
