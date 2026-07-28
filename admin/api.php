<?php
/* ============================================================
   Ramfluence Admin — JSON API
   Auth (session) + content store + leads + uploads.
   Data lives OUTSIDE git in ../data (persists across deploys).
   ============================================================ */
declare(strict_types=1);
error_reporting(E_ALL & ~E_DEPRECATED & ~E_NOTICE);
session_name('rf_admin');
session_start();
header('Content-Type: application/json');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

$ROOT   = dirname(__DIR__);                    // /var/www/ramfluence.cloud
$PRIV   = dirname($ROOT) . '/rf-cloud-data';   // OUTSIDE web root — never web-accessible
$PUB    = $ROOT . '/data';                     // web-served: content.js + uploaded images only
$UPLOAD = $PUB . '/uploads';
$CONTENT_JSON = $PRIV . '/content.json';       // private (source of truth)
$CONTENT_JS   = $PUB  . '/content.js';          // public (what the site loads)
$LEADS  = $PRIV . '/leads.json';               // private
$CONFIG = $PRIV . '/config.json';              // private (password hash)

@mkdir($PRIV, 0775, true);
@mkdir($UPLOAD, 0775, true);

function out($d){ echo json_encode($d, JSON_UNESCAPED_SLASHES|JSON_UNESCAPED_UNICODE); exit; }
function fail($m,$code=400){ http_response_code($code); out(['ok'=>false,'error'=>$m]); }
function body(){ $b=json_decode(file_get_contents('php://input'), true); return is_array($b)?$b:[]; }
function readJson($f,$def=[]){ if(!is_file($f)) return $def; $j=json_decode((string)file_get_contents($f), true); return $j===null?$def:$j; }
function writeJson($f,$d){ file_put_contents($f, json_encode($d, JSON_PRETTY_PRINT|JSON_UNESCAPED_SLASHES|JSON_UNESCAPED_UNICODE), LOCK_EX); }

$action = $_GET['action'] ?? ($_POST['action'] ?? '');
$cfg = readJson($CONFIG, null);
$isSetup = ($cfg === null || empty($cfg['hash']));

/* ---------- CSRF ---------- */
if (empty($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(16));
function needCsrf(){ $t=$_SERVER['HTTP_X_CSRF'] ?? ($_POST['csrf'] ?? ''); if(!hash_equals($_SESSION['csrf']??'', (string)$t)) fail('bad csrf',403); }
function needAuth(){ if(empty($_SESSION['auth'])) fail('unauthorized',401); }

/* ---------- public: session bootstrap ---------- */
if ($action === 'me') {
  out(['ok'=>true,'setup'=>$isSetup,'auth'=>!empty($_SESSION['auth']),'csrf'=>$_SESSION['csrf'],'user'=>($cfg['user']??'admin')]);
}

/* ---------- first-run setup ---------- */
if ($action === 'setup') {
  if (!$isSetup) fail('already set up');
  $b = body();
  $pw = (string)($b['password'] ?? '');
  $user = trim((string)($b['user'] ?? 'admin')) ?: 'admin';
  if (strlen($pw) < 6) fail('password min 6 chars');
  writeJson($CONFIG, ['user'=>$user,'hash'=>password_hash($pw, PASSWORD_DEFAULT),'created'=>date('c')]);
  $_SESSION['auth'] = true;
  out(['ok'=>true]);
}

/* ---------- login ---------- */
if ($action === 'login') {
  if ($isSetup) fail('not set up');
  $b = body();
  $pw = (string)($b['password'] ?? '');
  usleep(300000); // slow brute force
  if (!password_verify($pw, $cfg['hash'])) fail('galat password',401);
  $_SESSION['auth'] = true;
  session_regenerate_id(true);
  $_SESSION['auth'] = true;
  out(['ok'=>true]);
}

if ($action === 'logout') { $_SESSION=[]; session_destroy(); out(['ok'=>true]); }

/* ---------- content ---------- */
if ($action === 'getContent') { out(['ok'=>true,'content'=>readJson($CONTENT_JSON, new stdClass())]); }

if ($action === 'saveContent') {
  needAuth(); needCsrf();
  $b = body();
  if (!isset($b['content']) || !is_array($b['content'])) fail('no content');
  writeJson($CONTENT_JSON, $b['content']);
  // regenerate the JS the public site loads
  file_put_contents($CONTENT_JS,
    "window.RF_CONTENT = " . json_encode($b['content'], JSON_UNESCAPED_SLASHES|JSON_UNESCAPED_UNICODE) . ";\n", LOCK_EX);
  out(['ok'=>true,'saved'=>date('c')]);
}

/* ---------- media upload ---------- */
if ($action === 'upload') {
  needAuth(); needCsrf();
  if (empty($_FILES['file'])) fail('no file');
  $f = $_FILES['file'];
  if ($f['error'] !== 0) fail('upload error');
  if ($f['size'] > 6*1024*1024) fail('max 6MB');
  $ext = strtolower(pathinfo($f['name'], PATHINFO_EXTENSION));
  $ok = ['jpg','jpeg','png','webp','gif','svg','avif'];
  if (!in_array($ext, $ok, true)) fail('image files only');
  $name = date('Ymd-His') . '-' . bin2hex(random_bytes(3)) . '.' . $ext;
  if (!move_uploaded_file($f['tmp_name'], "$UPLOAD/$name")) fail('save failed');
  out(['ok'=>true,'url'=>"data/uploads/$name"]);
}

/* ---------- leads ---------- */
if ($action === 'getLeads') { needAuth(); out(['ok'=>true,'leads'=>readJson($LEADS, [])]); }
if ($action === 'deleteLead') {
  needAuth(); needCsrf();
  $id = (string)(body()['id'] ?? '');
  $leads = array_values(array_filter(readJson($LEADS, []), fn($l)=> ($l['id']??'') !== $id));
  writeJson($LEADS, $leads);
  out(['ok'=>true]);
}
if ($action === 'markLead') {
  needAuth(); needCsrf();
  $b=body(); $id=(string)($b['id']??''); $st=(string)($b['status']??'new');
  $leads = readJson($LEADS, []);
  foreach ($leads as &$l) if (($l['id']??'')===$id) $l['status']=$st;
  writeJson($LEADS, $leads);
  out(['ok'=>true]);
}

/* ---------- change password ---------- */
if ($action === 'changePassword') {
  needAuth(); needCsrf();
  $b=body();
  if (!password_verify((string)($b['current']??''), $cfg['hash'])) fail('current password galat',401);
  if (strlen((string)($b['next']??'')) < 6) fail('naya password min 6 chars');
  $cfg['hash'] = password_hash((string)$b['next'], PASSWORD_DEFAULT);
  writeJson($CONFIG, $cfg);
  out(['ok'=>true]);
}

fail('unknown action: '.$action, 404);
