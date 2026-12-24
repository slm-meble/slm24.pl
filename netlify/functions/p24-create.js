
const crypto = require('crypto');

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': 'https://slm24.pl',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Content-Type': 'application/json'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method Not Allowed' }) };
  }

  try {
    const { amount, email, description, language = 'pl', currency = 'PLN', sessionId } = JSON.parse(event.body);

    const merchantId = parseInt(process.env.P24_MERCHANT_ID, 10);
    const posId = parseInt(process.env.P24_POS_ID, 10);
    const crc = process.env.P24_CRC;
    const apiKey = process.env.P24_API_KEY;

    // Сума в грошах/центах (ціле число, наприклад 100.00 PLN = 10000)
    const amountInGrosze = Math.round(Number(amount) * 100);
    const orderSessionId = sessionId || `SLM-${Date.now()}`;

    const signString = JSON.stringify({
      sessionId: orderSessionId,
      merchantId: merchantId,
      amount: amountInGrosze,
      currency: currency,
      crc: crc
    });

    const sign = crypto.createHash('sha384').update(signString).digest('hex');
    const auth = Buffer.from(`${posId}:${apiKey}`).toString('base64');

    const payload = {
      merchantId,
      posId,
      sessionId: orderSessionId,
      amount: amountInGrosze,
      currency,
      description: description || `Zamówienie ${orderSessionId} – SLM Meble`,
      email,
      country: language === 'de' ? 'DE' : language === 'cs' ? 'CZ' : 'PL',
      language,
      urlReturn: `https://slm24.pl/${language === 'pl' ? '' : language + '/'}?payment=success`,
      sign
    };

    const response = await fetch('https://secure.przelewy24.pl/api/v1/transaction/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Basic ${auth}`
      },
      body: JSON.stringify(payload)
    });

    const result = await response.json();

    if (!response.ok || !result.data?.token) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: 'Błąd rejestracji transakcji P24', details: result })
      };
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        url: `https://secure.przelewy24.pl/trnRequest/${result.data.token}`,
        sessionId: orderSessionId
      })
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: err.message })
    };
  }
};
