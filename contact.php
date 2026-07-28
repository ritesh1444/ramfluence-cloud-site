<?php
/* Public endpoint: receives contact form + newsletter submissions -> data/leads.json */
declare(strict_types=1);
error_reporting(E_ALL & ~E_DEPRECATED & ~E_NOTICE);
header('Content-Type: application/json');
header('X-Content-Type-Options: nosniff');

$PRIV  = dirname(__DIR__) . '/rf-cloud-data';   // OUTSIDE web root (same store api.php uses)
$LEADS = $PRIV . '/leads.json';
@mkdir($PRIV, 0775, true);

function out($d){ echo json_encode($d, JSON_UNESCAPED_SLASHES|JSON_UNESCAPED_UNICODE); exit; }
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); out(['ok'=>false,'error'=>'POST only']); }

$b = json_decode(file_get_contents('php://input'), true);
if (!is_array($b)) $b = $_POST;

$clean = fn($v,$max=2000) => trim(mb_substr(strip_tags((string)($v ?? '')), 0, $max));
$type    = ($b['type'] ?? 'contact') === 'newsletter' ? 'newsletter' : 'contact';
$name    = $clean($b['name'] ?? '', 120);
$email   = $clean($b['email'] ?? '', 160);
$service = $clean($b['service'] ?? '', 80);
$message = $clean($b['message'] ?? '', 4000);
$hp      = trim((string)($b['company'] ?? '')); // honeypot

if ($hp !== '') out(['ok'=>true]); // silently drop bots
if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) { http_response_code(422); out(['ok'=>false,'error'=>'valid email required']); }
if ($type === 'contact' && $name === '') { http_response_code(422); out(['ok'=>false,'error'=>'name required']); }

$leads = is_file($LEADS) ? (json_decode((string)file_get_contents($LEADS), true) ?: []) : [];

// light throttle: same email+type within 30s -> ignore duplicate
$now = time();
foreach ($leads as $l) {
  if (($l['email']??'')===$email && ($l['type']??'')===$type && ($now - strtotime($l['at']??'@0')) < 30) out(['ok'=>true]);
}

array_unshift($leads, [
  'id'      => date('Ymd-His') . '-' . bin2hex(random_bytes(3)),
  'type'    => $type,
  'name'    => $name,
  'email'   => $email,
  'service' => $service,
  'message' => $message,
  'status'  => 'new',
  'ip'      => $_SERVER['REMOTE_ADDR'] ?? '',
  'at'      => date('c'),
]);
if (count($leads) > 5000) $leads = array_slice($leads, 0, 5000);
file_put_contents($LEADS, json_encode($leads, JSON_PRETTY_PRINT|JSON_UNESCAPED_SLASHES|JSON_UNESCAPED_UNICODE), LOCK_EX);

out(['ok'=>true]);
