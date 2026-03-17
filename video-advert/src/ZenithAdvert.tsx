import React from "react";
import { staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import {
    SceneOpening,
    SceneWeAreLive,
    SceneServices,
    SceneHiring,
    SceneCoverage,
    SceneContact,
} from "./Scenes";

const SceneWithAudio: React.FC<{
    children: React.ReactNode;
    audioFile: string;
}> = ({ children, audioFile }) => {
    return (
        <>
            {children}
            <Audio src={staticFile(audioFile)} volume={1} />
        </>
    );
};

export const ZenithAdvert: React.FC = () => {
    const fps = 30;
    const transitionDur = 20;

    // Scene durations matched to voiceover audio + buffer
    const s1 = 4 * fps;       // 2s audio + visual lead time
    const s2 = 5 * fps;       // 4s audio
    const s3 = 9 * fps;       // 8s audio
    const s4 = 9 * fps;       // 8s audio
    const s5 = 7 * fps;       // 6s audio
    const s6 = 9 * fps;       // 8s audio

    return (
        <TransitionSeries>
            {/* Scene 1: Logo Reveal */}
            <TransitionSeries.Sequence durationInFrames={s1}>
                <SceneWithAudio audioFile="voiceover/scene1-opening.mp3">
                    <SceneOpening />
                </SceneWithAudio>
            </TransitionSeries.Sequence>

            <TransitionSeries.Transition
                presentation={fade()}
                timing={linearTiming({ durationInFrames: transitionDur })}
            />

            {/* Scene 2: We Are Live! */}
            <TransitionSeries.Sequence durationInFrames={s2}>
                <SceneWithAudio audioFile="voiceover/scene2-live.mp3">
                    <SceneWeAreLive />
                </SceneWithAudio>
            </TransitionSeries.Sequence>

            <TransitionSeries.Transition
                presentation={slide({ direction: "from-right" })}
                timing={linearTiming({ durationInFrames: transitionDur })}
            />

            {/* Scene 3: Services — Open & Accepting */}
            <TransitionSeries.Sequence durationInFrames={s3}>
                <SceneWithAudio audioFile="voiceover/scene3-services.mp3">
                    <SceneServices />
                </SceneWithAudio>
            </TransitionSeries.Sequence>

            <TransitionSeries.Transition
                presentation={fade()}
                timing={linearTiming({ durationInFrames: transitionDur })}
            />

            {/* Scene 4: We're Hiring */}
            <TransitionSeries.Sequence durationInFrames={s4}>
                <SceneWithAudio audioFile="voiceover/scene4-hiring.mp3">
                    <SceneHiring />
                </SceneWithAudio>
            </TransitionSeries.Sequence>

            <TransitionSeries.Transition
                presentation={slide({ direction: "from-left" })}
                timing={linearTiming({ durationInFrames: transitionDur })}
            />

            {/* Scene 5: Coverage Areas */}
            <TransitionSeries.Sequence durationInFrames={s5}>
                <SceneWithAudio audioFile="voiceover/scene5-coverage.mp3">
                    <SceneCoverage />
                </SceneWithAudio>
            </TransitionSeries.Sequence>

            <TransitionSeries.Transition
                presentation={fade()}
                timing={linearTiming({ durationInFrames: transitionDur })}
            />

            {/* Scene 6: Contact / CTA */}
            <TransitionSeries.Sequence durationInFrames={s6}>
                <SceneWithAudio audioFile="voiceover/scene6-contact.mp3">
                    <SceneContact />
                </SceneWithAudio>
            </TransitionSeries.Sequence>
        </TransitionSeries>
    );
};
