import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const colors = {
  ink: "#020617",
  white: "#FFFFFF",
  soft: "#F8FAFC",
  text: "#0F172A",
  muted: "#475569",
  border: "#E2E8F0",
  emerald: "#059669",
  signal: "#34D399",
  teal: "#99F6E4",
  amber: "#FCD34D",
};

const beats = {
  hook: [0, 126],
  mock: [126, 242],
  report: [242, 359],
  loop: [359, 459],
  cta: [459, 555],
} as const;

type Range = readonly [number, number];

const clamp = (value: number, input: [number, number], output: [number, number]) =>
  interpolate(value, input, output, {extrapolateLeft: "clamp", extrapolateRight: "clamp"});

const sceneOpacity = (frame: number, [start, end]: Range) => {
  const fade = 12;
  const inValue = clamp(frame, [start, start + fade], [0, 1]);
  const outValue = clamp(frame, [end, end + fade], [1, 0]);
  return Math.min(inValue, outValue);
};

const pop = (frame: number, start: number, damping = 160) => {
  return spring({frame: frame - start, fps: 30, config: {damping, stiffness: 190}});
};

const container: React.CSSProperties = {
  fontFamily: 'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  color: colors.text,
  backgroundColor: colors.white,
};

const labelStyle: React.CSSProperties = {
  color: "#047857",
  fontSize: 21,
  fontWeight: 900,
  textTransform: "uppercase",
};

const headline: React.CSSProperties = {
  margin: 0,
  fontSize: 90,
  lineHeight: 0.95,
  fontWeight: 900,
  letterSpacing: 0,
};

const cardShadow = "0 24px 70px rgba(15, 23, 42, 0.12)";

const bars = (
  <span style={{position: "absolute", right: 8, bottom: 8, display: "flex", alignItems: "end", gap: 4, padding: 4, borderRadius: 7, background: colors.ink}}>
    {[10, 18, 28, 39].map((height) => (
      <span key={height} style={{width: 7, height, borderRadius: 999, background: colors.signal}} />
    ))}
  </span>
);

const Brand: React.FC<{light?: boolean; large?: boolean}> = ({light = false, large = false}) => (
  <div style={{display: "flex", alignItems: "center", gap: 18}}>
    <span
      style={{
        position: "relative",
        display: "grid",
        placeItems: "center",
        width: large ? 76 : 66,
        height: large ? 76 : 66,
        borderRadius: 16,
        background: light ? colors.white : colors.ink,
        border: light ? `1px solid ${colors.border}` : "none",
        boxShadow: light ? cardShadow : "none",
      }}
    >
      <Img src={staticFile("assets/logo.svg")} style={{width: 42, height: 42, filter: light ? "none" : "invert(1)"}} />
      {bars}
    </span>
    <span style={{fontSize: large ? 40 : 36, fontWeight: 900, color: light ? colors.text : colors.white}}>PrepSetu</span>
  </div>
);

const Button: React.FC<{children: React.ReactNode; primary?: boolean}> = ({children, primary = false}) => (
  <div
    style={{
      height: 68,
      minWidth: 218,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "0 27px",
      borderRadius: 10,
      fontSize: 22,
      fontWeight: 900,
      color: primary ? colors.white : colors.text,
      background: primary ? colors.emerald : colors.white,
      border: primary ? "none" : `1px solid ${colors.border}`,
      boxShadow: primary ? "0 24px 70px rgba(5, 150, 105, 0.24)" : "none",
    }}
  >
    {children}
  </div>
);

const Progress: React.FC<{value: number; delay?: number}> = ({value, delay = 0}) => {
  const frame = useCurrentFrame();
  const width = value * pop(frame, delay, 180);
  return (
    <div style={{height: 13, borderRadius: 999, overflow: "hidden", background: "#E2E8F0"}}>
      <div style={{height: "100%", width: `${width}%`, borderRadius: 999, background: `linear-gradient(90deg, ${colors.signal}, ${colors.amber})`}} />
    </div>
  );
};

const HookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const [start, end] = beats.hook;
  const opacity = sceneOpacity(frame, beats.hook);
  const title = pop(frame, 13);
  const imageScale = 1.06 - clamp(frame, [start, end], [0, 0.045]);
  const cardY = 90 * (1 - pop(frame, 64, 140));

  return (
    <AbsoluteFill style={{...container, opacity, background: colors.ink, overflow: "hidden"}}>
      <Img
        src={staticFile("assets/prepsetu-hero.png")}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "59% center",
          opacity: 0.78,
          transform: `scale(${imageScale})`,
        }}
      />
      <div style={{position: "absolute", inset: 0, background: "radial-gradient(circle at 23% 32%, rgba(2,6,23,0.98) 0%, rgba(2,6,23,0.88) 36%, rgba(2,6,23,0.55) 70%, rgba(2,6,23,0.18) 100%)"}} />
      <div style={{position: "absolute", left: -260, top: 180, width: 620, height: 620, borderRadius: 999, background: "radial-gradient(circle, rgba(52,211,153,0.28), rgba(52,211,153,0))", filter: "blur(8px)"}} />
      <div style={{position: "relative", height: "100%", padding: "106px 76px 90px", display: "flex", flexDirection: "column", gap: 30}}>
        <div style={{opacity: pop(frame, 5), transform: `translateY(${(1 - pop(frame, 5)) * -34}px)`}}>
          <Brand large />
        </div>
        <div style={{width: "max-content", border: "1px solid rgba(153,246,228,0.36)", background: "rgba(153,246,228,0.11)", color: colors.teal, borderRadius: 999, padding: "12px 18px", fontSize: 20, fontWeight: 900, textTransform: "uppercase", opacity: pop(frame, 10)}}>
          Built for Indian campus placements
        </div>
        <h1 style={{...headline, color: colors.white, fontSize: 104, maxWidth: 900, opacity: title, transform: `translateY(${(1 - title) * 60}px)`}}>
          Campus interview before the real one.
        </h1>
        <p style={{margin: 0, color: "rgba(255,255,255,0.84)", fontSize: 31, lineHeight: 1.46, fontWeight: 750, maxWidth: 830, opacity: pop(frame, 23)}}>
          Practice DSA, CS fundamentals, project and HR rounds with adaptive follow-ups.
        </p>
        <div style={{display: "flex", gap: 14, flexWrap: "wrap", opacity: pop(frame, 35)}}>
          {["500+ diagnostic mocks", "Question-level scoring", "7-day improvement plan"].map((chip) => (
            <span key={chip} style={{borderRadius: 999, border: "1px solid rgba(255,255,255,0.28)", background: "rgba(255,255,255,0.11)", color: "rgba(255,255,255,0.9)", padding: "12px 18px", fontSize: 20, fontWeight: 900}}>
              {chip}
            </span>
          ))}
        </div>
        <div style={{display: "flex", gap: 18, opacity: pop(frame, 45)}}>
          <Button primary>Start Interview</Button>
          <Button>View Sample Report</Button>
        </div>
        <div
          style={{
            marginTop: "auto",
            display: "grid",
            gridTemplateColumns: "160px 1fr",
            gap: 22,
            maxWidth: 690,
            border: "1px solid rgba(255,255,255,0.14)",
            borderRadius: 18,
            padding: 22,
            color: colors.white,
            background: "rgba(2,6,23,0.74)",
            boxShadow: "0 26px 80px rgba(2,6,23,0.45)",
            opacity: pop(frame, 64),
            transform: `translateY(${cardY}px)`,
          }}
        >
          <div style={{display: "grid", placeItems: "center", width: 144, height: 144, borderRadius: 999, background: `conic-gradient(${colors.signal} 0deg 260deg, rgba(255,255,255,0.16) 260deg 360deg)`}}>
            <div style={{display: "grid", placeItems: "center", width: 104, height: 104, borderRadius: 999, background: colors.ink, fontSize: 35, fontWeight: 900}}>72</div>
          </div>
          <div>
            <p style={{margin: 0, color: colors.teal, fontSize: 20, fontWeight: 900, textTransform: "uppercase"}}>Placement readiness</p>
            <p style={{margin: "8px 0 0", color: "rgba(255,255,255,0.74)", fontSize: 23, lineHeight: 1.35, fontWeight: 750}}>
              Each mock turns real answers into scores, follow-ups, and the next practice direction.
            </p>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const MockScene: React.FC = () => {
  const frame = useCurrentFrame();
  const opacity = sceneOpacity(frame, beats.mock);
  const local = frame - beats.mock[0];

  return (
    <AbsoluteFill style={{...container, opacity, background: colors.ink, padding: "106px 76px", color: colors.white}}>
      <div style={{position: "absolute", left: -270, top: 600, width: 560, height: 560, borderRadius: 999, background: "radial-gradient(circle, rgba(52,211,153,0.24), rgba(52,211,153,0))", filter: "blur(10px)"}} />
      <div style={{...labelStyle, color: colors.teal, opacity: pop(local, 1)}}>Live mock interview</div>
      <h2 style={{...headline, color: colors.white, fontSize: 86, marginTop: 30, opacity: pop(local, 7)}}>Answer. Follow-up. Improve.</h2>
      <div style={{marginTop: 32, border: "1px solid rgba(255,255,255,0.13)", borderRadius: 18, overflow: "hidden", background: colors.ink, boxShadow: "0 30px 80px rgba(2,6,23,0.30)", opacity: pop(local, 18)}}>
        <div style={{height: 72, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 24px", borderBottom: "1px solid rgba(255,255,255,0.10)", background: "rgba(255,255,255,0.04)"}}>
          <div style={{display: "flex", gap: 10}}>
            {["#F87171", "#FBBF24", colors.signal].map((dot) => <span key={dot} style={{width: 14, height: 14, borderRadius: 999, background: dot}} />)}
          </div>
          <div style={{display: "flex", alignItems: "center", gap: 10, padding: "9px 14px", borderRadius: 999, border: "1px solid rgba(52,211,153,0.30)", background: "rgba(52,211,153,0.12)", color: "#D1FAE5", fontSize: 17, fontWeight: 900}}>
            <Img src={staticFile("assets/mic.svg")} style={{width: 22, height: 22, filter: "invert(1)"}} />
            AI listening
          </div>
        </div>
        <div style={{display: "grid", gridTemplateColumns: "1.25fr 0.75fr"}}>
          <div style={{padding: 28, display: "flex", flexDirection: "column", gap: 18}}>
            <Chat local={local} delay={25} role="AI Interviewer">Explain the difference between process and thread in operating systems.</Chat>
            <Chat local={local} delay={34} role="You" mine>A process has its own memory. Threads share memory and are lighter to create.</Chat>
            <Chat local={local} delay={45} system>Good start. What problem can happen when multiple threads access shared data?</Chat>
          </div>
          <div style={{padding: 28, display: "grid", gap: 16, borderLeft: "1px solid rgba(255,255,255,0.10)", background: "rgba(255,255,255,0.03)"}}>
            <Metric value="08:42" label="Timer" />
            <Metric value="2/5" label="Question" />
            <div style={{borderRadius: 13, border: "1px solid rgba(52,211,153,0.28)", background: "rgba(52,211,153,0.11)", padding: 20}}>
              <p style={{margin: 0, color: "#D1FAE5", fontSize: 16, fontWeight: 900, textTransform: "uppercase"}}>Live readiness signal</p>
              <div style={{marginTop: 14}}><Progress value={72} delay={beats.mock[0] + 50} /></div>
              <p style={{margin: "12px 0 0", color: "rgba(255,255,255,0.72)", fontSize: 19, lineHeight: 1.3, fontWeight: 750}}>Add synchronization terms and an example to improve depth.</p>
            </div>
          </div>
        </div>
      </div>
      <div style={{display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 18, marginTop: 30}}>
        {[
          ["mic.svg", "Structured practice", "Timers, prompts, and feedback tied to the actual response."],
          ["target.svg", "Real mode", "Hide hints, limit time, and release feedback at completion."],
          ["brain.svg", "Readiness engine", "Track DBMS, OS, DSA, projects, HR, and communication."],
        ].map(([icon, title, body], index) => (
          <Feature key={title} icon={icon} title={title} body={body} visible={pop(local, 62 + index * 4)} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

const Chat: React.FC<{local: number; delay: number; role?: string; mine?: boolean; system?: boolean; children: React.ReactNode}> = ({local, delay, role, mine = false, system = false, children}) => {
  const visible = pop(local, delay, 150);
  return (
    <div
      style={{
        marginLeft: mine ? 44 : 0,
        marginRight: mine || system ? 0 : 50,
        borderRadius: 12,
        padding: 20,
        fontSize: 22,
        lineHeight: 1.38,
        fontWeight: 750,
        background: system ? "rgba(252,211,77,0.12)" : mine ? "rgba(52,211,153,0.12)" : "rgba(255,255,255,0.08)",
        border: system ? "1px solid rgba(252,211,77,0.34)" : mine ? "1px solid rgba(52,211,153,0.30)" : "none",
        color: system ? "#FFFBEB" : mine ? "#ECFDF5" : "rgba(255,255,255,0.83)",
        opacity: visible,
        transform: `translateX(${(1 - visible) * -32}px)`,
      }}
    >
      {role ? <span style={{display: "block", marginBottom: 8, color: colors.teal, fontSize: 15, fontWeight: 900, textTransform: "uppercase"}}>{role}</span> : null}
      {children}
    </div>
  );
};

const Metric: React.FC<{value: string; label: string}> = ({value, label}) => (
  <div style={{borderRadius: 12, border: "1px solid rgba(255,255,255,0.10)", background: "rgba(255,255,255,0.05)", padding: 18}}>
    <p style={{margin: 0, color: colors.white, fontSize: 34, fontWeight: 900, fontVariantNumeric: "tabular-nums"}}>{value}</p>
    <p style={{margin: "5px 0 0", color: "rgba(255,255,255,0.52)", fontSize: 15, fontWeight: 900, textTransform: "uppercase"}}>{label}</p>
  </div>
);

const Feature: React.FC<{icon: string; title: string; body: string; visible: number}> = ({icon, title, body, visible}) => (
  <div style={{minHeight: 172, borderRadius: 14, border: `1px solid ${colors.border}`, background: colors.white, padding: 22, boxShadow: cardShadow, opacity: visible, transform: `translateY(${(1 - visible) * 36}px)`}}>
    <span style={{display: "grid", placeItems: "center", width: 50, height: 50, borderRadius: 11, background: "#ECFDF5"}}>
      <Img src={staticFile(`assets/${icon}`)} style={{width: 29, height: 29}} />
    </span>
    <h3 style={{margin: "18px 0 8px", color: colors.text, fontSize: 23, lineHeight: 1.1, fontWeight: 900}}>{title}</h3>
    <p style={{margin: 0, color: colors.muted, fontSize: 18, lineHeight: 1.36, fontWeight: 750}}>{body}</p>
  </div>
);

const ReportScene: React.FC = () => {
  const frame = useCurrentFrame();
  const local = frame - beats.report[0];
  const opacity = sceneOpacity(frame, beats.report);
  const score = Math.round(72 * pop(local, 35, 170));
  const degrees = 260 * pop(local, 30, 170);

  return (
    <AbsoluteFill style={{...container, opacity, background: colors.white, padding: "106px 76px"}}>
      <div style={{...labelStyle, opacity: pop(local, 2)}}>Sample report</div>
      <h2 style={{...headline, fontSize: 82, maxWidth: 900, marginTop: 32, opacity: pop(local, 8)}}>Know what to practise next.</h2>
      <p style={{margin: "32px 0 0", color: colors.muted, fontSize: 31, lineHeight: 1.45, fontWeight: 750, maxWidth: 830, opacity: pop(local, 18)}}>Every score explains what was correct, what was missing, and what to retry.</p>
      <div style={{display: "grid", gridTemplateColumns: "0.85fr 1.15fr", gap: 28, marginTop: 50}}>
        <div style={{borderRadius: 18, background: colors.ink, padding: 32, color: colors.white, boxShadow: "0 28px 80px rgba(2,6,23,0.24)", opacity: pop(local, 25), minHeight: 640}}>
          <div style={{display: "flex", alignItems: "center", gap: 18}}>
            <span style={{display: "flex", alignItems: "end", gap: 5}}>{[13, 23, 34, 48].map((height) => <span key={height} style={{width: 8, height, background: colors.signal, borderRadius: 999}} />)}</span>
            <span style={{color: colors.teal, fontSize: 20, fontWeight: 900, textTransform: "uppercase"}}>Example result</span>
          </div>
          <div style={{position: "relative", display: "grid", placeItems: "center", width: 330, height: 330, margin: "42px auto 34px", borderRadius: 999, background: `conic-gradient(${colors.signal} 0deg ${degrees}deg, rgba(255,255,255,0.13) ${degrees}deg 360deg)`}}>
            <div style={{position: "absolute", inset: 34, borderRadius: 999, border: "5px solid rgba(252,211,77,0.55)", borderLeftColor: "rgba(252,211,77,0)", borderBottomColor: "rgba(252,211,77,0)"}} />
            <div style={{position: "relative", zIndex: 2, display: "grid", placeItems: "center", width: 224, height: 224, borderRadius: 999, background: colors.ink, textAlign: "center"}}>
              <span style={{color: "rgba(255,255,255,0.58)", fontSize: 16, fontWeight: 900, textTransform: "uppercase"}}>Placement readiness</span>
              <span style={{color: colors.white, fontSize: 82, lineHeight: 0.9, fontWeight: 900}}>{score}</span>
              <span style={{color: "rgba(255,255,255,0.58)", fontSize: 19, fontWeight: 800}}>out of 100</span>
            </div>
          </div>
          <p style={{margin: 0, color: "rgba(255,255,255,0.76)", fontSize: 23, lineHeight: 1.42, fontWeight: 750}}>Ready for service-based technical rounds. DBMS depth and DSA optimisation need work for product-based rounds.</p>
        </div>
        <div style={{display: "flex", flexDirection: "column", gap: 17, borderRadius: 18, border: `1px solid ${colors.border}`, background: colors.white, padding: 28, boxShadow: cardShadow, opacity: pop(local, 30)}}>
          <div style={{display: "flex", alignItems: "center", gap: 18}}>
            <span style={{display: "grid", placeItems: "center", width: 50, height: 50, borderRadius: 11, background: "#ECFDF5"}}><Img src={staticFile("assets/file.svg")} style={{width: 29}} /></span>
            <span style={labelStyle}>Question-level evidence</span>
          </div>
          {[
            ["Technical accuracy", 78],
            ["Conceptual depth", 64],
            ["Communication", 74],
            ["Confidence", 69],
            ["Problem-solving", 71],
            ["Follow-ups", 66],
          ].map(([name, value], index) => (
            <ScoreRow key={name} name={String(name)} value={Number(value)} delay={beats.report[0] + 45 + index * 4} />
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const ScoreRow: React.FC<{name: string; value: number; delay: number}> = ({name, value, delay}) => (
  <div style={{display: "grid", gridTemplateColumns: "210px 1fr 54px", gap: 14, alignItems: "center"}}>
    <span style={{color: "#334155", fontSize: 18, fontWeight: 800}}>{name}</span>
    <Progress value={value} delay={delay} />
    <strong style={{color: colors.text, fontSize: 20, fontWeight: 900, textAlign: "right"}}>{value}</strong>
  </div>
);

const LoopScene: React.FC = () => {
  const frame = useCurrentFrame();
  const local = frame - beats.loop[0];
  const opacity = sceneOpacity(frame, beats.loop);

  return (
    <AbsoluteFill style={{...container, opacity, background: colors.soft, padding: "106px 76px"}}>
      <div style={{...labelStyle, opacity: pop(local, 2)}}>Personalised preparation dashboard</div>
      <h2 style={{...headline, fontSize: 82, maxWidth: 890, marginTop: 32, opacity: pop(local, 8)}}>One next action after every mock.</h2>
      <div style={{display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 18, marginTop: 42}}>
        {[
          ["First readiness score", "After 1 mock", "Generated from a completed interview, not a static quiz."],
          ["Interview history", "Attempt-by-attempt", "Retry comparisons show whether answers are improving."],
          ["Weak topics", "From missed evidence", "Built from gaps, examples, and follow-up handling."],
          ["Recommended task", "One next action", "Picked from the highest-impact gap after scoring."],
        ].map(([label, value, detail], index) => (
          <DashCard key={label} label={label} value={value} detail={detail} highlight={index === 3} visible={pop(local, 20 + index * 4)} />
        ))}
      </div>
      <div style={{marginTop: "auto", borderRadius: 18, border: `1px solid ${colors.border}`, background: colors.white, padding: 24, boxShadow: cardShadow, opacity: pop(local, 55)}}>
        <div style={labelStyle}>Example dashboard</div>
        {[
          ["DBMS", 78],
          ["Operating Systems", 61],
          ["Networks", 54],
          ["OOP", 83],
          ["HR", 69],
        ].map(([name, value], index) => (
          <div key={name} style={{display: "grid", gridTemplateColumns: "150px 1fr 54px", gap: 14, alignItems: "center", marginTop: 16}}>
            <span style={{color: "#334155", fontSize: 18, fontWeight: 900}}>{name}</span>
            <Progress value={Number(value)} delay={beats.loop[0] + 64 + index * 4} />
            <strong style={{color: colors.text, fontSize: 19, fontWeight: 900, textAlign: "right"}}>{value}%</strong>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

const DashCard: React.FC<{label: string; value: string; detail: string; highlight?: boolean; visible: number}> = ({label, value, detail, highlight = false, visible}) => (
  <div style={{minHeight: 202, borderRadius: 16, border: `1px solid ${highlight ? colors.amber : colors.border}`, background: highlight ? "#FFFBEB" : colors.white, padding: 24, boxShadow: cardShadow, opacity: visible, transform: `translateY(${(1 - visible) * 40}px)`}}>
    <p style={{margin: 0, color: highlight ? "#92400E" : "#047857", fontSize: 17, fontWeight: 900}}>{label}</p>
    <p style={{margin: "10px 0 8px", color: colors.text, fontSize: 40, lineHeight: 0.98, fontWeight: 900}}>{value}</p>
    <p style={{margin: 0, color: colors.muted, fontSize: 19, lineHeight: 1.32, fontWeight: 750}}>{detail}</p>
  </div>
);

const CtaScene: React.FC = () => {
  const frame = useCurrentFrame();
  const local = frame - beats.cta[0];
  const opacity = sceneOpacity(frame, beats.cta);

  return (
    <AbsoluteFill style={{...container, opacity, background: colors.white, padding: "106px 76px"}}>
      <div style={{opacity: pop(local, 3)}}><Brand light large /></div>
      <div style={{display: "flex", flex: 1, flexDirection: "column", justifyContent: "center", gap: 36}}>
        <div style={{...labelStyle, opacity: pop(local, 12)}}>AI placement coach for Indian engineers</div>
        <h2 style={{...headline, fontSize: 96, opacity: pop(local, 18)}}>Start your mock before the real one.</h2>
        <p style={{margin: 0, color: colors.muted, fontSize: 31, lineHeight: 1.45, fontWeight: 750, maxWidth: 850, opacity: pop(local, 28)}}>Realistic mocks, adaptive follow-ups, readiness reports, and one clear next practice task.</p>
        <div style={{display: "flex", gap: 18, opacity: pop(local, 38)}}><Button primary>Start Interview</Button><Button>View Sample Report</Button></div>
        <div style={{display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16}}>
          {[
            ["Interview in 2-3 Days", "Rs 149", "Focused 72-hour prep pack."],
            ["3-Month Sprint", "Rs 699", "Placement-season practice loop."],
            ["Monthly Practice", "Rs 299", "Eight mocks per month."],
          ].map(([name, price, detail], index) => (
            <div key={name} style={{minHeight: 188, borderRadius: 16, border: `1px solid ${index === 1 ? colors.signal : colors.border}`, background: colors.white, padding: 22, boxShadow: index === 1 ? "0 18px 60px rgba(16,185,129,0.20)" : cardShadow, opacity: pop(local, 48 + index * 4), transform: `translateY(${(1 - pop(local, 48 + index * 4)) * 40}px)`}}>
              <p style={{margin: 0, color: colors.muted, fontSize: 18, fontWeight: 900}}>{name}</p>
              <p style={{margin: "12px 0 6px", color: colors.text, fontSize: 44, lineHeight: 1, fontWeight: 900}}>{price}</p>
              <p style={{margin: 0, color: colors.muted, fontSize: 17, lineHeight: 1.28, fontWeight: 750}}>{detail}</p>
            </div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const PrepSetuShort: React.FC = () => {
  return (
    <AbsoluteFill style={container}>
      <HookScene />
      <MockScene />
      <ReportScene />
      <LoopScene />
      <CtaScene />
    </AbsoluteFill>
  );
};
