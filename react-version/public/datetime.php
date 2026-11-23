<?php
// Sends the current server date and time to the React app as JSON
date_default_timezone_set('Africa/Kigali');

header('Content-Type: application/json');
echo json_encode([
    'date' => date('l, j F Y'),
    'time' => date('H:i:s'),
]);
