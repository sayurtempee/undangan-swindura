<?php
date_default_timezone_set('Asia/Jakarta');
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Preflight request handling
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

$db_file = __DIR__ . '/rsvp.db';
$json_file = __DIR__ . '/rsvp.json';

// Detect support for SQLite3, otherwise fallback to JSON
$use_sqlite = class_exists('SQLite3');

function get_db_connection($db_file)
{
    try {
        $db = new SQLite3($db_file);
        $db->exec("CREATE TABLE IF NOT EXISTS rsvp (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nama TEXT NOT NULL,
            ucapan TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )");
        return $db;
    } catch (Exception $e) {
        return null;
    }
}

// ----------------------------------------------------
// HANDLE GET REQUEST: Fetch all RSVPs
// ----------------------------------------------------
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $rsvps = [];

    if ($use_sqlite) {
        $db = get_db_connection($db_file);
        if ($db) {
            $results = $db->query("SELECT id, nama, ucapan, created_at FROM rsvp ORDER BY id DESC");
            if ($results) {
                while ($row = $results->fetchArray(SQLITE3_ASSOC)) {
                    $rsvps[] = $row;
                }
            }
            $db->close();
        } else {
            $use_sqlite = false; // Fallback to JSON if DB fails to open
        }
    }

    if (!$use_sqlite) {
        if (file_exists($json_file)) {
            $json_data = file_get_contents($json_file);
            $rsvps = json_decode($json_data, true) ?: [];
            // Sort by id descending
            usort($rsvps, function ($a, $b) {
                return $b['id'] - $a['id'];
            });
        }
    }

    echo json_encode(['success' => true, 'data' => $rsvps]);
    exit;
}

// ----------------------------------------------------
// HANDLE POST REQUEST: Insert a new RSVP
// ----------------------------------------------------
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // Read input data (handles both raw JSON and Form Data)
    $input = json_decode(file_get_contents('php://input'), true);
    if (!$input) {
        $input = $_POST;
    }

    $nama = isset($input['nama']) ? trim(htmlspecialchars($input['nama'])) : '';
    $ucapan = isset($input['ucapan']) ? trim(htmlspecialchars($input['ucapan'])) : '';

    // Honeypot spam protection
    $honeypot = isset($input['website']) ? $input['website'] : '';
    if (!empty($honeypot)) {
        echo json_encode(['success' => false, 'message' => 'Spam detected.']);
        exit;
    }

    // Custom basic spam/bot check (simple math question response)
    $security_ans = isset($input['security_answer']) ? intval($input['security_answer']) : 0;
    $security_expected = isset($input['security_expected']) ? intval($input['security_expected']) : 0;
    if ($security_ans !== $security_expected || $security_expected === 0) {
        echo json_encode(['success' => false, 'message' => 'Jawaban keamanan salah.']);
        exit;
    }

    // Input validations
    if (empty($nama) || empty($ucapan)) {
        echo json_encode(['success' => false, 'message' => 'Semua kolom wajib diisi.']);
        exit;
    }

    if (strlen($nama) < 2 || strlen($nama) > 100) {
        echo json_encode(['success' => false, 'message' => 'Panjang nama harus antara 2 hingga 100 karakter.']);
        exit;
    }

    if (strlen($ucapan) < 5 || strlen($ucapan) > 1000) {
        echo json_encode(['success' => false, 'message' => 'Panjang ucapan harus antara 5 hingga 1000 karakter.']);
        exit;
    }

    $saved = false;
    $new_record = [
        'id' => time() . rand(100, 999), // unique ID for JSON fallback
        'nama' => $nama,
        'ucapan' => $ucapan,
        'created_at' => date('Y-m-d H:i:s')
    ];

    if ($use_sqlite) {
        $db = get_db_connection($db_file);
        if ($db) {
            $stmt = $db->prepare("INSERT INTO rsvp (nama, ucapan, created_at) VALUES (:nama, :ucapan, :created_at)");
            if ($stmt) {
                $stmt->bindValue(':nama', $nama, SQLITE3_TEXT);
                $stmt->bindValue(':ucapan', $ucapan, SQLITE3_TEXT);
                $stmt->bindValue(':created_at', date('Y-m-d H:i:s'), SQLITE3_TEXT);
                $result = $stmt->execute();
                if ($result) {
                    $saved = true;
                    $new_record['id'] = $db->lastInsertRowID();
                    $new_record['created_at'] = date('Y-m-d H:i:s');
                }
            }
            $db->close();
        } else {
            $use_sqlite = false; // Fallback to JSON if SQLite open fails
        }
    }

    if (!$use_sqlite) {
        $rsvps = [];
        if (file_exists($json_file)) {
            $json_data = file_get_contents($json_file);
            $rsvps = json_decode($json_data, true) ?: [];
        }
        $rsvps[] = $new_record;
        if (file_put_contents($json_file, json_encode($rsvps, JSON_PRETTY_PRINT)) !== false) {
            $saved = true;
        }
    }

    if ($saved) {
        echo json_encode([
            'success' => true,
            'message' => 'Konfirmasi kehadiran berhasil disimpan!',
            'data' => $new_record
        ]);
    } else {
        echo json_encode([
            'success' => false,
            'message' => 'Gagal menyimpan data. Silakan coba lagi.'
        ]);
    }
    exit;
}

// Default method not allowed
http_response_code(405);
echo json_encode(['success' => false, 'message' => 'Method not allowed.']);
exit;
