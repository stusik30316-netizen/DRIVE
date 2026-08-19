const TELEGRAM_BOT_TOKEN = Deno.env.get('TELEGRAM_BOT_TOKEN');
const TELEGRAM_CHAT_ID = Deno.env.get('TELEGRAM_CHAT_ID');

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

function json(body: object, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (request.method !== 'POST') return json({ error: 'Use a POST request.' }, 405);

  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
    console.error('Telegram secrets are not configured');
    return json({ error: 'Telegram notifications are not configured.' }, 503);
  }

  try {
    const response = await fetch(
      `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: TELEGRAM_CHAT_ID,
          text: '🎉 На сайте зарегистрировался новый пользователь.',
        }),
      },
    );

    if (!response.ok) {
      const details = await response.text();
      console.error('Telegram API request failed', response.status, details);
      return json({ error: 'Telegram did not accept the message.' }, 502);
    }

    return json({ sent: true });
  } catch (error) {
    console.error('Telegram notification failed', error);
    return json({ error: 'Could not send the Telegram message.' }, 500);
  }
});
