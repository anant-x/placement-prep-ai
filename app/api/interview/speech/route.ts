import { NextResponse } from "next/server";
import { getStudentSession } from "@/lib/auth";
import {
  ElevenLabsConfigurationError,
  ElevenLabsRequestError,
  normalizeInterviewSpeechRequest,
  synthesizeInterviewSpeech
} from "@/lib/elevenLabs";
import {
  consumeAuthAttempt,
  getClientIdentifier,
  hasTrustedOrigin,
  isJsonRequest
} from "@/lib/requestSecurity";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!hasTrustedOrigin(request) || !isJsonRequest(request)) {
    return NextResponse.json({ error: "Invalid request." }, { status: 403 });
  }

  const session = await getStudentSession();
  if (!session) {
    return NextResponse.json({ error: "Login required." }, { status: 401 });
  }

  const speechRequest = normalizeInterviewSpeechRequest(
    await request.json().catch(() => null)
  );
  if (!speechRequest) {
    return NextResponse.json(
      { error: "A valid interview question is required." },
      { status: 400 }
    );
  }

  const rateKey = getClientIdentifier(request, `${session.email}:interview-speech`);
  if (!(await consumeAuthAttempt(rateKey, 80))) {
    return NextResponse.json(
      { error: "Question voice limit reached. Try again in 15 minutes." },
      { status: 429 }
    );
  }

  try {
    const audio = await synthesizeInterviewSpeech(speechRequest.text);
    return new Response(audio, {
      headers: {
        "Cache-Control": "private, no-store, max-age=0",
        "Content-Length": String(audio.byteLength),
        "Content-Type": "audio/mpeg",
        "X-Content-Type-Options": "nosniff"
      }
    });
  } catch (error) {
    if (error instanceof ElevenLabsConfigurationError) {
      return NextResponse.json(
        { error: "Enhanced question voice is unavailable." },
        { status: 503 }
      );
    }

    const status = error instanceof ElevenLabsRequestError ? error.status : "unknown";
    console.error("ElevenLabs question voice failed", { status });
    return NextResponse.json(
      { error: "Enhanced question voice is temporarily unavailable." },
      { status: 502 }
    );
  }
}
