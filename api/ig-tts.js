import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';

const ALLOWED_VOICES = new Set([
  'sl-SI-PetraNeural',
  'sl-SI-RokNeural',
  'en-GB-SoniaNeural',
  'en-US-AvaNeural',
  'de-DE-KatjaNeural'
]);

const FRAME_BYTES = 288;
const FRAME_SEC = 576 / 24000; // 24 ms per MPEG-2 Layer III 24 kHz 96 kbps frame

function sanitizeText(raw) {
  return String(raw || '')
    .replace(/\[[^\]]*\]/g, ' ') // strip optional [0.0s] cue markers
    .replace(/[<>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 420);
}

async function synthesizeMp3(text, voice, ratePct) {
  const tts = new MsEdgeTTS();
  await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3);
  const clampedRate = Math.round(Math.max(-10, Math.min(24, ratePct)));
  const rateStr = clampedRate >= 0 ? `+${clampedRate}%` : `${clampedRate}%`;
  const { audioStream } = tts.toStream(text, { rate: rateStr, pitch: '+1Hz' });

  const chunks = [];
  for await (const chunk of audioStream) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const buf = Buffer.concat(chunks);
  const duration = (buf.length / FRAME_BYTES) * FRAME_SEC;
  return { buf, duration, rateStr };
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Expose-Headers', 'X-Audio-Duration, X-Audio-Rate, X-Audio-Voice');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Metoda ni dovoljena.' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const text = sanitizeText(body.text);
    if (!text) {
      return res.status(400).json({ error: 'Najprej vpišite scenarij za glasovno pripoved.' });
    }

    const voice = ALLOWED_VOICES.has(body.voice) ? body.voice : 'sl-SI-PetraNeural';
    const maxDuration = Number(body.maxDuration) > 0 ? Math.min(30, Number(body.maxDuration)) : 0;
    const requestedRate = Number.isFinite(Number(body.rate)) ? Number(body.rate) : 6;

    let result = await synthesizeMp3(text, voice, requestedRate);

    // Samodejna prilagoditev hitrosti (največ +24 %), če besedilo rahlo preseže dolžino Reela
    if (maxDuration > 0 && result.duration > maxDuration - 0.1) {
      const targetDur = Math.max(2, maxDuration - 0.35);
      const currentSpeed = 1 + requestedRate / 100;
      const nextSpeed = currentSpeed * (result.duration / targetDur);
      const adjustedRate = Math.round(Math.max(requestedRate + 4, Math.min(24, (nextSpeed - 1) * 100)));
      if (adjustedRate !== requestedRate) {
        result = await synthesizeMp3(text, voice, adjustedRate);
      }
    }

    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Audio-Duration', result.duration.toFixed(2));
    res.setHeader('X-Audio-Rate', result.rateStr);
    res.setHeader('X-Audio-Voice', voice);
    return res.status(200).send(result.buf);
  } catch (err) {
    console.error('[api/ig-tts] Synthesis failed:', err);
    return res.status(502).json({
      error: 'Sinteza glasu trenutno ni uspela. Poskusite znova čez trenutek.'
    });
  }
}
