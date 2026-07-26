import assert from "node:assert/strict";
import test from "node:test";
import {
  MAX_INTERVIEW_SPEECH_CHARACTERS,
  normalizeInterviewSpeechRequest
} from "../lib/elevenLabs";

test("interview speech input is normalized and language-aware", () => {
  assert.deepEqual(
    normalizeInterviewSpeechRequest({
      text: "  Tell me   about your project. ",
      preferredLanguage: "English"
    }),
    { text: "Tell me about your project.", preferredLanguage: "english" }
  );
  assert.deepEqual(
    normalizeInterviewSpeechRequest({
      text: "अपने प्रोजेक्ट के बारे में बताइए।",
      preferredLanguage: "Hindi + English"
    }),
    {
      text: "अपने प्रोजेक्ट के बारे में बताइए।",
      preferredLanguage: "hindi"
    }
  );
});

test("interview speech input rejects empty and oversized text", () => {
  assert.equal(normalizeInterviewSpeechRequest({ text: "   " }), null);
  assert.equal(
    normalizeInterviewSpeechRequest({
      text: "x".repeat(MAX_INTERVIEW_SPEECH_CHARACTERS + 1)
    }),
    null
  );
});
