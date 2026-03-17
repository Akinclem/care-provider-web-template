import React from "react";
import { Composition } from "remotion";
import { ZenithAdvert } from "./ZenithAdvert";

const DURATION = 1190; // (120+150+270+270+210+270) - 5×20 transitions ≈ 39.7s
const FPS = 30;

export const RemotionRoot: React.FC = () => {
    return (
        <>
            {/* Facebook Feed — 1:1 square */}
            <Composition
                id="FacebookAd"
                component={ZenithAdvert}
                durationInFrames={DURATION}
                fps={FPS}
                width={1080}
                height={1080}
            />
            {/* Google / YouTube Video Ad — 16:9 landscape */}
            <Composition
                id="GoogleAd"
                component={ZenithAdvert}
                durationInFrames={DURATION}
                fps={FPS}
                width={1920}
                height={1080}
            />
            {/* Instagram Reels / TikTok / YouTube Shorts — 9:16 vertical */}
            <Composition
                id="VerticalAd"
                component={ZenithAdvert}
                durationInFrames={DURATION}
                fps={FPS}
                width={1080}
                height={1920}
            />
        </>
    );
};
