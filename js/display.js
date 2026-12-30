
 // ========================================
 // 🌿 画面表示処理 🌿
 // ========================================


// ========================================
// 🌿 HTML要素の作成 🌿
// ========================================

// テキストを表示するHTML要素を作成する
function createElement(tag, className, text)
{
    const element = document.createElement(tag);

    element.className = className;
    element.textContent = text;

    return element;
}


// ========================================
// 🌿 旅行先情報の表示 🌿
// ========================================

export function displayDestination(destination)
{
    const container = document.querySelector('#destination_info');

    container.replaceChildren();

    const title = createElement(
        'h2',
        '',
        '旅行先情報'
    );

    const details = document.createElement('div');
    details.className = 'destination-details';

    const items = [
        ['旅行先', destination.name],
        ['国', destination.country],
        ['緯度', destination.latitude],
        ['経度', destination.longitude],
        ['国コード', destination.country_code],
        ['タイムゾーン', destination.timezone]
    ];

    items.forEach(item => {
        const detail = document.createElement('div');
        detail.className = 'detail-item';

        const label = createElement('strong', '', item[0]);
        const value = createElement('span', '', item[1]);

        detail.append(label, value);
        details.append(detail);
    });

    container.append(title, details);
}


// ========================================
// 🌿 天気情報の表示 🌿
// ========================================

// 天気コードを日本語に変換する
function getWeatherDescription(code)
{
    const descriptions = {
        0: '快晴',
        1: '晴れ',
        2: '一部曇り',
        3: '曇り',
        45: '霧',
        48: '霧氷',
        51: '弱い霧雨',
        53: '霧雨',
        55: '強い霧雨',
        61: '弱い雨',
        63: '雨',
        65: '強い雨',
        71: '弱い雪',
        73: '雪',
        75: '強い雪',
        80: 'にわか雨',
        81: '雨',
        82: '激しいにわか雨',
        95: '雷雨',
        96: 'ひょうを伴う雷雨',
        99: '激しい雷雨'
    };

    return descriptions[code] || '不明';
}


// 天気情報を表示する
export function displayWeather(weather)
{
    const container = document.querySelector('#weather_info');

    container.replaceChildren();

    const title = createElement('h2', '', '天気情報');

    const temperature = createElement(
        'p',
        'weather-temperature',
        `${weather.temperature_2m} ℃`
    );

    const description = createElement(
        'p',
        'weather-description',
        getWeatherDescription(weather.weather_code)
    );

    const humidity = createElement(
        'p',
        'weather-detail',
        `湿度：${weather.relative_humidity_2m} %`
    );

    const apparent = createElement(
        'p',
        'weather-detail',
        `体感温度：${weather.apparent_temperature} ℃`
    );

    const wind = createElement(
        'p',
        'weather-detail',
        `風速：${weather.wind_speed_10m} km/h`
    );

    container.append(
        title,
        temperature,
        description,
        humidity,
        apparent,
        wind
    );
}


// ========================================
// 🌿 為替情報の表示 🌿
// ========================================

// 為替情報を表示する
export function displayExchangeRate(exchange, currencyCode)
{
    const container = document.querySelector('#exchange_info');

    container.replaceChildren();

    const title = createElement('h2', '', '為替情報');

    // 為替レートを取得する
    const rateValue = exchange.rates?.[currencyCode];

    // 為替レートの数値を確認する
    if (
        typeof rateValue !== 'number' ||
        !Number.isFinite(rateValue)
    )
    {
        const error = createElement(
            'p',
            'empty-message',
            '為替情報を取得できませんでした。'
        );

        container.append(title, error);

        return;
    }

    // 為替レートを表示する
    const rate = createElement(
        'p',
        'exchange-rate',
        `1 JPY = ${rateValue.toFixed(4)} ${currencyCode}`
    );

    // 基準日がある場合のみ表示する
    if(exchange.date)
    {
        const date = createElement(
            'p',
            'exchange-date',
            `基準日：${exchange.date}`
        );

        container.append(title, rate, date);
    }
    else
    {
        container.append(title, rate);
    }
}


// ========================================
// 🌿 観光スポットの表示 🌿
// ========================================

export function displayAttractions(attractions)
{
    const container = document.querySelector('#attractions_list');

    container.replaceChildren();

    if(attractions.length === 0)
    {
        container.append(
            createElement(
                'p',
                'empty-message',
                '観光スポットが見つからなかったよ。'
            )
        );

        return;
    }

    attractions.forEach(attraction => {
        const card = document.createElement('article');
        card.className = 'attraction-card';

        const name = createElement(
            'h3',
            '',
            attraction.name || '名称不明'
        );

        const kinds = createElement(
            'p',
            '',
            `分類：${attraction.kinds || '不明'}`
        );

        card.append(name, kinds);

        if(attraction.xid)
        {
            const link = document.createElement('a');

            link.href = `https://opentripmap.com/en/card/${encodeURIComponent(attraction.xid)}`;
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            link.textContent = '詳細を見る';

            card.append(link);
        }

        container.append(card);
    });
}


// ========================================
// 🌿 エラー表示 🌿
// ========================================

export function displayError(containerId, message)
{
    const container = document.querySelector(`#${containerId}`);

    if(!container)
    {
        return;
    }

    // 既存の見出しを取得する
    const titleText = container.querySelector('h2')?.textContent;

    // コンテナ内を初期化する
    container.replaceChildren();

    // 見出しを再作成する
    if(titleText)
    {
        const title = createElement('h2', '', titleText);

        container.append(title);
    }

    // エラーメッセージを作成する
    const error = createElement(
        'p',
        'empty-message',
        message
    );

    container.append(error);
}
