
// ========================================
// 🌿 API通信処理 🌿
// ========================================

// OpenTripMap APIキー
// APIキーを取得したらここに入力する
const OPENTRIPMAP_API_KEY = '';


// ========================================
// 🌿 API共通通信処理 🌿
// ========================================

// APIにリクエストを送信してJSONを取得する
async function fetchJson(url, signal)
{
    const response = await fetch(url, {
        signal: signal
    });

    // HTTPエラーを確認する
    if(!response.ok)
    {
        throw new Error(`通信エラー：${response.status}`);
    }

    // JSONデータに変換する
    const data = await response.json();

    return data;
}


// ========================================
// 🌿 旅行先情報の取得 🌿
// ========================================

// 旅行先の名前から位置情報を取得する
async function getDestination(keyword, signal)
{
    const url = new URL('https://geocoding-api.open-meteo.com/v1/search');

    url.search = new URLSearchParams({
        name: keyword,
        count: 1,
        language: 'ja',
        format: 'json'
    });

    const data = await fetchJson(url, signal);

    // 検索結果が存在するか確認する
    if(!data.results || data.results.length === 0)
    {
        throw new Error('旅行先が見つからなかったよ。');
    }

    // 最初の検索結果を取得する
    const destination = data.results[0];

    return {
        name: destination.name,
        country: destination.country || '不明',
        country_code: destination.country_code || '',
        latitude: destination.latitude,
        longitude: destination.longitude,
        timezone: destination.timezone || '不明'
    };
}


// ========================================
// 🌿 天気情報の取得 🌿
// ========================================

// 緯度・経度から現在の天気を取得する
async function getWeather(destination, signal)
{
    const url = new URL('https://api.open-meteo.com/v1/forecast');

    url.search = new URLSearchParams({
        latitude: destination.latitude,
        longitude: destination.longitude,
        current: 'temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m',
        timezone: 'auto'
    });

    const data = await fetchJson(url, signal);

    return data.current;
}


// ========================================
// 🌿 為替情報の取得 🌿
// ========================================

// 国コードから通貨コードを判定する
function getCurrencyCode(countryCode)
{
    const currencies = {
        JP: 'JPY',
        US: 'USD',
        GB: 'GBP',
        FR: 'EUR',
        DE: 'EUR',
        IT: 'EUR',
        ES: 'EUR',
        NL: 'EUR',
        PT: 'EUR',
        GR: 'EUR',
        AT: 'EUR',
        BE: 'EUR',
        CH: 'CHF',
        CA: 'CAD',
        AU: 'AUD',
        NZ: 'NZD',
        KR: 'KRW',
        CN: 'CNY',
        TW: 'TWD',
        TH: 'THB',
        SG: 'SGD',
        MY: 'MYR',
        ID: 'IDR',
        PH: 'PHP',
        IN: 'INR',
        TR: 'TRY',
        AE: 'AED',
        HK: 'HKD',
        VN: 'VND',
        MX: 'MXN',
        BR: 'BRL',
        ZA: 'ZAR'
    };

    return currencies[countryCode] || null;
}


// 日本円から旅行先通貨への為替レートを取得する
async function getExchangeRate(currencyCode, signal)
{
    // 日本円の場合は換算する必要がない
    if(currencyCode === 'JPY')
    {
        return {
            date: '換算不要',
            base: 'JPY',
            quote: 'JPY',
            rate: 1
        };
    }

    if(!currencyCode)
    {
        throw new Error('対応する通貨が見つからなかったよ。');
    }

    const url = `https://api.frankfurter.dev/v2/rate/jpy/${currencyCode.toLowerCase()}`;

    const data = await fetchJson(url, signal);

    return data;
}


// ========================================
// 🌿 観光スポットの取得 🌿
// ========================================

// 緯度・経度から観光スポットを取得する
async function getAttractions(destination, signal)
{
    if(!OPENTRIPMAP_API_KEY)
    {
        throw new Error('OpenTripMapのAPIキーを設定してね。');
    }

    const url = new URL('https://api.opentripmap.com/0.1/en/places/radius');

    url.search = new URLSearchParams({
        radius: 5000,
        lon: destination.longitude,
        lat: destination.latitude,
        limit: 9,
        rate: 2,
        format: 'json',
        apikey: OPENTRIPMAP_API_KEY
    });

    const data = await fetchJson(url, signal);

    if(!Array.isArray(data) || data.length === 0)
    {
        throw new Error('観光スポットが見つからなかったよ。');
    }

    return data;
}
