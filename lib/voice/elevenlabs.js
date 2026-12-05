/**
 * Server-side ElevenLabs Voice & Conversational AI Helper
 * Keeps ELEVENLABS_API_KEY strictly on the server.
 */

const DEFAULT_VOICE_ID = "21m00Tcm4TlvDq8ikWAM"; // Rachel — built-in default ElevenLabs voice (works on Free tier)

export function getElevenLabsConfig() {
  const apiKey = (process.env.ELEVENLABS_API_KEY || "").trim();
  const agentId = (process.env.ELEVENLABS_AGENT_ID || "").trim();
  const voiceId = (process.env.ELEVENLABS_VOICE_ID || DEFAULT_VOICE_ID).trim();

  const hasApiKey =
    apiKey.length > 15 && !apiKey.includes("your_elevenlabs");
  const hasAgentId =
    agentId.length > 8 && !agentId.includes("your_agent");

  return {
    ttsConfigured: hasApiKey,
    agentConfigured: hasApiKey && hasAgentId,
    publicAgentConfigured: hasAgentId,
    voiceId,
    hasApiKey,
    hasAgentId,
    apiKey,
    agentId,
  };
}

export function getPublicElevenLabsStatus() {
  const cfg = getElevenLabsConfig();
  return {
    ttsConfigured: cfg.ttsConfigured,
    agentConfigured: cfg.agentConfigured,
    hasApiKey: cfg.hasApiKey,
    hasAgentId: cfg.hasAgentId,
    voiceId: cfg.voiceId,
    mode: cfg.agentConfigured
      ? "ElevenLabs Voice Agent + TTS"
      : cfg.ttsConfigured
      ? "ElevenLabs TTS + Browser Voice Interview"
      : "Browser Web Speech Fallback",
  };
}

export async function fetchElevenLabsSignedUrl() {
  const cfg = getElevenLabsConfig();
  if (!cfg.hasApiKey || !cfg.hasAgentId) {
    throw new Error(
      "Missing ELEVENLABS_API_KEY or ELEVENLABS_AGENT_ID in environment configuration."
    );
  }

  const res = await fetch(
    `https://api.elevenlabs.io/v1/convai/conversation/get-signed-url?agent_id=${encodeURIComponent(cfg.agentId)}`,
    {
      method: "GET",
      headers: {
        "xi-api-key": cfg.apiKey,
      },
      cache: "no-store",
    }
  );

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`ElevenLabs signed URL request failed (${res.status}): ${errText}`);
  }

  const data = await res.json();
  return data.signed_url;
}

export async function synthesizeSpeechMp3(text, customVoiceId) {
  const cfg = getElevenLabsConfig();
  if (!cfg.hasApiKey) {
    throw new Error("Missing ELEVENLABS_API_KEY in environment configuration.");
  }

  const voiceId = (customVoiceId || cfg.voiceId || DEFAULT_VOICE_ID).trim();
  const cleanText = String(text || "").trim().slice(0, 2500);
  if (!cleanText) {
    throw new Error("Text is required for speech synthesis.");
  }

  const res = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}`,
    {
      method: "POST",
      headers: {
        "xi-api-key": cfg.apiKey,
        "Content-Type": "application/json",
        Accept: "audio/mpeg",
      },
      body: JSON.stringify({
        text: cleanText,
        model_id: "eleven_flash_v2_5",
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.75,
        },
      }),
    }
  );

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`ElevenLabs TTS failed (${res.status}): ${errText}`);
  }

  return Buffer.from(await res.arrayBuffer());
}
