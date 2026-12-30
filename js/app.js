
 // ========================================
// 🌿 旅行情報検索アプリ 🌿
// ========================================

import {
    getDestination,
    getWeather,
    getExchangeRate,
    getAttractions
} from './api.js';

import {
    displayDestination,
    displayWeather,
    displayExchangeRate,
    displayAttractions,
    displayError
} from './display.js';


// ========================================
// 🌿 HTML要素の取得 🌿
// ========================================

const searchForm = document.querySelector('#search_form');
const destinationInput = document.querySelector('#destination_input');
const searchStatus = document.querySelector('#search_status');
const searchButton = document.querySelector('#search_btn');


// ========================================
// 🌿 通信管理 🌿
// ========================================

// 現在実行中のAPI通信を管理する
let currentController = null;


// ========================================
// 🌿 検索状態の確認 🌿
// ========================================

// 現在の検索処理か確認する
function isCurrentSearch(signal)
{
    return currentController &&
           currentController.signal === signal &&
           !signal.aborted;
}


// ========================================
// 🌿 検索処理 🌿
// ========================================

async function searchTravel(keyword)
{
    // 前回の通信があれば中断する
    if(currentController)
    {
        currentController.abort();
    }

    // 新しい通信管理オブジェクトを作成する
    currentController = new AbortController();

    const signal = currentController.signal;

    // 確認
    console.log('🍒 currentController', currentController);
    console.log('🍒 signal', signal);

    // 検索開始
    searchButton.disabled = true;
    searchStatus.textContent = '旅行先を検索しているよ...';

    // 前回の検索結果を初期化する
    displayError('destination_info', '旅行先を検索中...');
    displayError('weather_info', '天気情報を取得中...');
    displayError('exchange_info', '為替情報を取得中...');

    document.querySelector('#attractions_list').replaceChildren();

    try
    {
        // ========================================
        // 🌿 旅行先情報の取得 🌿
        // ========================================

        const destination = await getDestination(keyword, signal);

        // 古い検索処理なら終了する
        if(!isCurrentSearch(signal))
        {
            return;
        }

        // 旅行先情報を表示する
        displayDestination(destination);

        searchStatus.textContent = `${destination.name}の情報を取得しているよ...`;

        // ========================================
        // 🌿 為替通貨の判定 🌿
        // ========================================

        const currencyCode = getCurrencyCode(destination.country_code);

        // ========================================
        // 🌿 複数API通信を並行実行 🌿
        // ========================================

        const results = await Promise.allSettled([
            getWeather(destination, signal),

            // 通貨コードが取得できない場合はエラーにする
            currencyCode
                ? getExchangeRate(currencyCode, signal)
                : Promise.reject(
                    new Error('対応する通貨コードが見つかりません。')
                ),

            getAttractions(destination, signal)
        ]);

        // 確認
        console.log('🍒 results(Promise.allSettled)', results);

        // 古い検索処理なら終了する
        if(!isCurrentSearch(signal))
        {
            return;
        }

        // ========================================
        // 🌿 天気情報の表示 🌿
        // ========================================

        if(results[0].status === 'fulfilled')
        {
            displayWeather(results[0].value);
        }
        else if(results[0].reason?.name !== 'AbortError')
        {
            displayError('weather_info', '天気情報を取得できなかったよ。');
        }

        // ========================================
        // 🌿 為替情報の表示 🌿
        // ========================================

        if(results[1].status === 'fulfilled')
        {
            displayExchangeRate(
                results[1].value,
                currencyCode
            );
        }
        else if(results[1].reason?.name !== 'AbortError')
        {
            displayError('exchange_info', '為替情報を取得できなかったよ。');

            console.error(
                '為替情報取得エラー:',
                results[1].reason
            );
        }

        // ========================================
        // 🌿 観光スポットの表示 🌿
        // ========================================

        if(results[2].status === 'fulfilled')
        {
            displayAttractions(results[2].value);
        }
        else if(results[2].reason?.name !== 'AbortError')
        {
            const container = document.querySelector('#attractions_list');

            container.replaceChildren();

            container.append(
                document.createTextNode(
                    '観光情報を取得できなかったよ。APIキーや通信状態を確認してね。'
                )
            );
        }

        // ========================================
        // 🌿 検索完了 🌿
        // ========================================

        searchStatus.textContent = `${destination.name}の検索が完了したよ！`;
    }
    catch(error)
    {
        // 通信中断の場合はエラー表示しない
        if(error.name === 'AbortError')
        {
            return;
        }

        console.error(error);

        searchStatus.textContent = error.message;

        displayError('destination_info', error.message);
    }
    finally
    {
        // 現在の検索処理だけボタンを有効にする
        if(isCurrentSearch(signal))
        {
            searchButton.disabled = false;
            currentController = null;
        }
    }
}


// ========================================
// 🌿 通貨コード取得 🌿
// ========================================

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


// ========================================
// 🌿 検索フォームのイベント 🌿
// ========================================

searchForm.addEventListener('submit', event => {
    event.preventDefault();

    const keyword = destinationInput.value.trim();

    if(!keyword)
    {
        searchStatus.textContent = '旅行先を入力してね。';
        return;
    }

    searchTravel(keyword);
});
