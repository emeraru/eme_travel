
// ========================================
// 🌿 API通信処理 🌿
// ========================================


// ========================================
// 🌿 API共通通信処理 🌿
// ========================================

// APIにリクエストを送信してJSONを取得する
async function fetchJson(url, options = {})
{
    // fetchでAPIにアクセスする
    const response = await fetch(url, options);

    // HTTPエラーの確認
    if (!response.ok)
    {
        throw new Error(
            `API通信エラー: ${response.status}`
        );
    }

    // JSONを取得する
    return await response.json();
}


// ========================================
// 🌿 目的地情報取得 🌿
// ========================================

// 目的地の緯度・経度などを取得する
export async function getDestination(keyword, signal)
{
    // Open-Meteo Geocoding API
    const url = new URL(
        'https://geocoding-api.open-meteo.com/v1/search'
    );

    // リクエストパラメータ
    url.search = new URLSearchParams({
        name: keyword,
        count: 1,
        language: 'ja',
        format: 'json'
    });

    // API通信
    const data = await fetchJson(url, {
        signal: signal
    });

    // 検索結果がない場合
    if (!data.results || data.results.length === 0)
    {
        throw new Error('目的地が見つかりませんでした。');
    }

    // 先頭の検索結果を返す
    return data.results[0];
}


// ========================================
// 🌿 天気情報取得 🌿
// ========================================

// 目的地の天気を取得する
export async function getWeather(destination, signal)
{
    // Open-Meteo Weather API
    const url = new URL(
        'https://api.open-meteo.com/v1/forecast'
    );

    // リクエストパラメータ
    url.search = new URLSearchParams({
        latitude: destination.latitude,
        longitude: destination.longitude,
        current: [
            'temperature_2m',
            'relative_humidity_2m',
            'apparent_temperature',
            'weather_code',
            'wind_speed_10m'
        ].join(',')
    });

    // API通信
    const data = await fetchJson(url, {
        signal: signal
    });

    // 天気情報を返す
    return data.current;
}



// ========================================
// 🌿 為替情報取得 🌿
// ========================================

// 目的地の通貨と日本円の為替レートを取得する
export async function getExchangeRate(currencyCode, signal)
{
    // 通貨コードの確認
    if (!currencyCode)
    {
        throw new Error('通貨コードが指定されていません。');
    }

    // 日本円の場合
    if (currencyCode === 'JPY')
    {
        return {
            base: 'JPY',
            rates: {
                JPY: 1
            }
        };
    }

    // Frankfurter API
    const url = new URL(
        'https://api.frankfurter.dev/v1/latest'
    );

    // リクエストパラメータ
    url.search = new URLSearchParams({
        base: 'JPY',
        symbols: currencyCode
    });

    // API通信
    const data = await fetchJson(url, {
        signal: signal
    });

    // 為替データの存在確認
    if (
        !data.rates ||
        typeof data.rates[currencyCode] !== 'number'
    )
    {
        throw new Error(
            `為替情報を取得できませんでした: ${currencyCode}`
        );
    }

    // 為替情報を返す
    return data;
}




// ========================================
// 🌿 観光スポット取得 🌿
// ========================================

// 目的地周辺の観光スポットを取得する
export async function getAttractions(destination, signal)
{
    // PHPに送信するデータ
    const requestData = {
        lat: destination.latitude,
        lon: destination.longitude
    };

    // api.phpにアクセスする
    const data = await fetchJson('./api.php', {
        method: 'POST',

        headers: {
            'Content-Type': 'application/json'
        },

        body: JSON.stringify(requestData),

        signal: signal
    });

    // 観光スポット情報を返す
    return data;
}
