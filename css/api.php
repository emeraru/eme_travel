
<?php

// ========================================
// 🌿 API設定 🌿
// ========================================

// JSON形式で返却する
header('Content-Type: application/json; charset=utf-8');

// POST以外のアクセスを拒否する
if ($_SERVER['REQUEST_METHOD'] !== 'POST')
{
    http_response_code(405);

    echo json_encode(array(
        'error' => 'Method Not Allowed'
    ));

    exit;
}


// ========================================
// 🌿 APIキーの読み込み 🌿
// ========================================

// API設定ファイルを読み込む
$config = require_once __DIR__ . '/config/api_config.php';

// APIキーを取得する
$apiKey = $config['opentripmap_api_key'] ?? '';


// APIキーの確認
if ($apiKey === '')
{
    http_response_code(500);

    echo json_encode(array(
        'error' => 'APIキーが設定されていません。'
    ), JSON_UNESCAPED_UNICODE);

    exit;
}


// ========================================
// 🌿 POSTデータの取得 🌿
// ========================================

// JSON形式のPOSTデータを取得する
$json = file_get_contents('php://input');

// JSONをPHPの連想配列に変換する
$data = json_decode($json, true);


// POSTデータの確認
if (!is_array($data))
{
    http_response_code(400);

    echo json_encode(array(
        'error' => 'POSTデータが不正です。'
    ), JSON_UNESCAPED_UNICODE);

    exit;
}


// 緯度・経度を取得する
$lat = $data['lat'] ?? null;
$lon = $data['lon'] ?? null;


// 数値の確認
if (
    !is_numeric($lat) ||
    !is_numeric($lon)
)
{
    http_response_code(400);

    echo json_encode(array(
        'error' => '緯度または経度が不正です。'
    ), JSON_UNESCAPED_UNICODE);

    exit;
}


// 緯度・経度の範囲を確認する
$lat = (float)$lat;
$lon = (float)$lon;

if (
    $lat < -90 ||
    $lat > 90 ||
    $lon < -180 ||
    $lon > 180
)
{
    http_response_code(400);

    echo json_encode(array(
        'error' => '緯度または経度が範囲外です。'
    ), JSON_UNESCAPED_UNICODE);

    exit;
}


// ========================================
// 🌿 OpenTripMap API通信 🌿
// ========================================

// APIのURL
$url = 'https://api.opentripmap.com/0.1/en/places/radius';

// リクエストパラメータ
$params = array(
    'radius' => 5000,
    'lon' => $lon,
    'lat' => $lat,
    'limit' => 9,
    'rate' => 2,
    'format' => 'json',
    'apikey' => $apiKey
);

// URLにパラメータを追加する
$requestUrl = $url . '?' . http_build_query($params);


// cURLを初期化する
$curl = curl_init();

// cURLの設定
curl_setopt_array($curl, array(
    CURLOPT_URL => $requestUrl,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_CONNECTTIMEOUT => 10,
    CURLOPT_TIMEOUT => 20,
    CURLOPT_SSL_VERIFYPEER => true
));

// APIへリクエストを送信する
$response = curl_exec($curl);

// HTTPステータスコードを取得する
$statusCode = curl_getinfo($curl, CURLINFO_HTTP_CODE);

// cURLエラーを取得する
$curlError = curl_error($curl);

// cURLを終了する
curl_close($curl);


// ========================================
// 🌿 API通信結果の確認 🌿
// ========================================

// 通信エラーの確認
if ($response === false)
{
    http_response_code(502);

    echo json_encode(array(
        'error' => 'OpenTripMapとの通信に失敗しました。',
        'detail' => $curlError
    ), JSON_UNESCAPED_UNICODE);

    exit;
}


// HTTPステータスコードの確認
if ($statusCode !== 200)
{
    http_response_code(502);

    echo json_encode(array(
        'error' => 'OpenTripMap APIから正常な応答がありません。',
        'status' => $statusCode
    ), JSON_UNESCAPED_UNICODE);

    exit;
}


// JSONデータの確認
$result = json_decode($response, true);

if (!is_array($result))
{
    http_response_code(502);

    echo json_encode(array(
        'error' => 'APIから受け取ったJSONが不正です。'
    ), JSON_UNESCAPED_UNICODE);

    exit;
}


// ========================================
// 🌿 JSONデータの返却 🌿
// ========================================

// JavaScriptへJSONを返す
echo json_encode(
    $result,
    JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE
);

