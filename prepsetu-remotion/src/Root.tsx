import React from "react";
import {Composition} from "remotion";
import {PrepSetuShort} from "./PrepSetuShort";

export const Root: React.FC = () => {
  return (
    <Composition
      id="PrepSetuRemotionShort"
      component={PrepSetuShort}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={555}
    />
  );
};
