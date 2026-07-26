const ELEVENLABS_API_BASE_URL = "https://api.elevenlabs.io/v1";
const DEFAULT_VOICE_ID = "21m00Tcm4TlvDq8ikWAM";
const DEFAULT_MODEL_ID = "eleven_multilingual_v2";

export const MAX_INTERVIEW_SPEECH_CHARACTERS = 1_600;

export type InterviewSpeechRequest = {
  text: string;
  preferredLanguage: "english" | "hindi";
};

export class ElevenLabsConfigurationError extends Error {
  constructor() {
    super("ElevenLabs is not configured.");
    this.name = "ElevenLabsConfigurationError";
  }
}

export class ElevenLabsRequestError extends Error {
  readonly status: number;

  constructor(status: number) {
    super("ElevenLabs speech generation failed.");
    this.name = "ElevenLabsRequestError";
    this.status = status;
  }
}

export function normalizeInterviewSpeechRequest(
  value: unknown
): InterviewSpeechRequest | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const candidate = value as { text?: unknown; preferredLanguage?: unknown };
  if (typeof candidate.text !== "string") {
    return null;
  }

  const text = candidate.text.trim().replace(/\s+/g, " ");
  if (!text || text.length > MAX_INTERVIEW_SPEECH_CHARACTERS) {
    return null;
  }

  const preferredLanguage =
    typeof candidate.preferredLanguage === "string" &&
    candidate.preferredLanguage.toLowerCase().includes("hindi")
      ? "hindi"
      : "english";

  return { text, preferredLanguage };
}

export async function synthesizeInterviewSpeech(text: string) {
  const apiKey = process.env.ELEVENLABS_API_KEY?.trim();
  if (!apiKey) {
    throw new ElevenLabsConfigurationError();
  }

  const voiceId = process.env.ELEVENLABS_VOICE_ID?.trim() || DEFAULT_VOICE_ID;
  const modelId = process.env.ELEVENLABS_MODEL_ID?.trim() || DEFAULT_MODEL_ID;
  const response = await fetch(
    `${ELEVENLABS_API_BASE_URL}/text-to-speech/${encodeURIComponent(voiceId)}?output_format=mp3_44100_128`,
    {
      method: "POST",
      headers: {
        accept: "audio/mpeg",
        "content-type": "application/json",
        "xi-api-key": apiKey
      },
      body: JSON.stringify({
        text,
        model_id: modelId,
        voice_settings: {
          stability: 0.52,
          similarity_boost: 0.78,
          style: 0.12,
          use_speaker_boost: true
        }
      }),
      signal: AbortSignal.timeout(15_000)
    }
  );

  if (!response.ok) {
    throw new ElevenLabsRequestError(response.status);
  }

  return response.arrayBuffer();
}
