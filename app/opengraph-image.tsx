import { ImageResponse } from "next/og";

export const alt = "PrepSetu — AI Placement Coach for Indian Engineers";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          alignItems: "center",
          background: "linear-gradient(135deg, #020617 0%, #0f172a 55%, #064e3b 100%)",
          color: "white",
          display: "flex",
          height: "100%",
          justifyContent: "center",
          padding: 72,
          width: "100%"
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", maxWidth: 980 }}>
          <div style={{ color: "#99f6e4", display: "flex", fontSize: 30, fontWeight: 700 }}>
            PREPSETU · PLACEMENT PRACTICE
          </div>
          <div style={{ display: "flex", fontSize: 72, fontWeight: 900, lineHeight: 1.05, marginTop: 26 }}>
            Practise the interview before it counts.
          </div>
          <div style={{ color: "#cbd5e1", display: "flex", fontSize: 30, lineHeight: 1.4, marginTop: 30 }}>
            Technical, project and HR mock interviews for Indian engineering students.
          </div>
        </div>
      </div>
    ),
    size
  );
}
