<?php
// This PHP script will dynamically load all PDF files from the certificates directory
// and return them as JSON for the JavaScript to use

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

$certificatesDir = 'certificates/';
$certificates = [];

if (is_dir($certificatesDir)) {
    $files = scandir($certificatesDir);
    
    foreach ($files as $file) {
        if (pathinfo($file, PATHINFO_EXTENSION) === 'pdf') {
            $certificates[] = $file;
        }
    }
    
    // Sort the certificates naturally (1, 2, 10, 11, etc.)
    natsort($certificates);
    $certificates = array_values($certificates);
}

echo json_encode([
    'success' => true,
    'certificates' => $certificates,
    'count' => count($certificates)
]);
?>