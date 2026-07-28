import React from "react";
import {
    useCurrentFrame,
    useVideoConfig,
    interpolate,
    spring,
    Img,
    staticFile,
    Sequence,
} from "remotion";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";

const { fontFamily: playfair } = loadPlayfair("normal", {
    weights: ["700", "800"],
    subsets: ["latin"],
});
const { fontFamily: inter } = loadInter("normal", {
    weights: ["400", "500", "600", "700"],
    subsets: ["latin"],
});

// ─── Brand colors ──────────────────────────────
const COLORS = {
    navy: "#1a237e",
    blue: "#2979d6",
    lightBlue: "#d9ecff",
    gold: "#f59e0b",
    orange: "#f97316",
    red: "#ef4444",
    green: "#22c55e",
    darkBg: "#0e1133",
    white: "#ffffff",
};

// ─── Scene 1: Opening — Logo Reveal ────────────
export const SceneOpening: React.FC = () => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();

    const logoScale = spring({ frame, fps, config: { damping: 12, stiffness: 80 } });
    const logoOpacity = interpolate(frame, [0, 0.5 * fps], [0, 1], {
        extrapolateRight: "clamp",
    });

    const taglineOpacity = interpolate(frame, [1 * fps, 1.6 * fps], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
    });
    const taglineY = interpolate(frame, [1 * fps, 1.6 * fps], [30, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
    });

    // Pulsing glow ring
    const glowScale = interpolate(frame, [0, 2 * fps], [0.8, 1.15], {
        extrapolateRight: "clamp",
    });
    const glowOpacity = interpolate(frame, [0, 1 * fps, 2 * fps], [0, 0.5, 0.2], {
        extrapolateRight: "clamp",
    });

    // Particles
    const particles = Array.from({ length: 20 }, (_, i) => {
        const angle = (i / 20) * Math.PI * 2;
        const radius = interpolate(frame, [0.5 * fps, 2.5 * fps], [0, 300 + (i % 3) * 100], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
        });
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;
        const particleOpacity = interpolate(frame, [0.5 * fps, 1.5 * fps, 2.5 * fps], [0, 0.6, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
        });
        return { x, y, opacity: particleOpacity, size: 3 + (i % 4) * 2 };
    });

    return (
        <div
            style={{
                width: "100%",
                height: "100%",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                background: `radial-gradient(ellipse at center, ${COLORS.navy} 0%, ${COLORS.darkBg} 100%)`,
                position: "relative",
                overflow: "hidden",
            }}
        >
            {/* Background gradient mesh */}
            <div
                style={{
                    position: "absolute",
                    top: "-20%",
                    right: "-10%",
                    width: 600,
                    height: 600,
                    borderRadius: "50%",
                    background: `radial-gradient(circle, ${COLORS.blue}22, transparent 70%)`,
                    filter: "blur(80px)",
                }}
            />
            <div
                style={{
                    position: "absolute",
                    bottom: "-15%",
                    left: "-10%",
                    width: 500,
                    height: 500,
                    borderRadius: "50%",
                    background: `radial-gradient(circle, ${COLORS.gold}15, transparent 70%)`,
                    filter: "blur(60px)",
                }}
            />

            {/* Particles */}
            {particles.map((p, i) => (
                <div
                    key={i}
                    style={{
                        position: "absolute",
                        top: "50%",
                        left: "50%",
                        width: p.size,
                        height: p.size,
                        borderRadius: "50%",
                        background: i % 2 === 0 ? COLORS.gold : COLORS.blue,
                        opacity: p.opacity,
                        transform: `translate(${p.x}px, ${p.y}px)`,
                    }}
                />
            ))}

            {/* Glow ring */}
            <div
                style={{
                    position: "absolute",
                    width: 280,
                    height: 280,
                    borderRadius: "50%",
                    border: `3px solid ${COLORS.gold}`,
                    opacity: glowOpacity,
                    transform: `scale(${glowScale})`,
                }}
            />

            {/* Logo */}
            <div
                style={{
                    opacity: logoOpacity,
                    transform: `scale(${logoScale})`,
                }}
            >
                <Img
                    src={staticFile("care_logo.png")}
                    style={{ width: 200, height: "auto" }}
                />
            </div>

            {/* Company name */}
            <div
                style={{
                    opacity: taglineOpacity,
                    transform: `translateY(${taglineY}px)`,
                    textAlign: "center",
                    marginTop: 20,
                }}
            >
                <div
                    style={{
                        fontFamily: playfair,
                        fontSize: 42,
                        fontWeight: 800,
                        color: COLORS.white,
                        letterSpacing: 2,
                    }}
                >
                    Care Business
                </div>
                <div
                    style={{
                        fontFamily: inter,
                        fontSize: 16,
                        fontWeight: 500,
                        color: COLORS.gold,
                        letterSpacing: 6,
                        textTransform: "uppercase",
                        marginTop: 8,
                    }}
                >
                    Care Group
                </div>
            </div>
        </div>
    );
};

// ─── Scene 2: "We Are Live!" announcement ──────
export const SceneWeAreLive: React.FC = () => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();

    const titleScale = spring({ frame, fps, config: { damping: 8, stiffness: 100 } });
    const subtitleOpacity = interpolate(frame, [0.8 * fps, 1.4 * fps], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
    });
    const subtitleY = interpolate(frame, [0.8 * fps, 1.4 * fps], [40, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
    });

    // Animated line
    const lineWidth = interpolate(frame, [1.2 * fps, 2 * fps], [0, 400], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
    });

    // Badge
    const badgeScale = spring({ frame: frame - Math.floor(1.5 * fps), fps, config: { damping: 10 } });

    return (
        <div
            style={{
                width: "100%",
                height: "100%",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                background: `linear-gradient(135deg, ${COLORS.darkBg} 0%, ${COLORS.navy} 50%, #1e3a6e 100%)`,
                position: "relative",
                overflow: "hidden",
            }}
        >
            {/* Animated circles */}
            <div
                style={{
                    position: "absolute",
                    top: "10%",
                    right: "5%",
                    width: 300,
                    height: 300,
                    borderRadius: "50%",
                    border: `2px solid ${COLORS.blue}30`,
                    transform: `rotate(${frame * 0.5}deg)`,
                }}
            />
            <div
                style={{
                    position: "absolute",
                    bottom: "10%",
                    left: "5%",
                    width: 250,
                    height: 250,
                    borderRadius: "50%",
                    border: `2px solid ${COLORS.gold}25`,
                    transform: `rotate(${-frame * 0.3}deg)`,
                }}
            />

            {/* Main title */}
            <div
                style={{
                    transform: `scale(${titleScale})`,
                    textAlign: "center",
                }}
            >
                <div
                    style={{
                        fontFamily: playfair,
                        fontSize: 80,
                        fontWeight: 800,
                        color: COLORS.white,
                        textShadow: `0 0 60px ${COLORS.blue}80`,
                        lineHeight: 1.1,
                    }}
                >
                    We Are
                </div>
                <div
                    style={{
                        fontFamily: playfair,
                        fontSize: 100,
                        fontWeight: 800,
                        background: `linear-gradient(135deg, ${COLORS.gold}, ${COLORS.orange})`,
                        WebkitBackgroundClip: "text",
                        WebkitTextFillColor: "transparent",
                        lineHeight: 1.1,
                    }}
                >
                    LIVE!
                </div>
            </div>

            {/* Divider line */}
            <div
                style={{
                    width: lineWidth,
                    height: 3,
                    background: `linear-gradient(90deg, transparent, ${COLORS.gold}, transparent)`,
                    marginTop: 30,
                    marginBottom: 30,
                    borderRadius: 2,
                }}
            />

            {/* Subtitle */}
            <div
                style={{
                    opacity: subtitleOpacity,
                    transform: `translateY(${subtitleY}px)`,
                    textAlign: "center",
                }}
            >
                <div
                    style={{
                        fontFamily: inter,
                        fontSize: 28,
                        fontWeight: 500,
                        color: COLORS.lightBlue,
                        maxWidth: 700,
                        lineHeight: 1.5,
                    }}
                >
                    Delivering compassionate, person-centred care
                    <br />
                    across <span style={{ color: COLORS.gold, fontWeight: 700 }}>Glasgow & surrounding councils</span>
                </div>
            </div>

            {/* CI Registered badge */}
            <div
                style={{
                    transform: `scale(${Math.max(0, badgeScale)})`,
                    marginTop: 40,
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    background: `${COLORS.green}20`,
                    border: `1px solid ${COLORS.green}50`,
                    borderRadius: 30,
                    padding: "10px 24px",
                }}
            >
                <div
                    style={{
                        width: 12,
                        height: 12,
                        borderRadius: "50%",
                        background: COLORS.green,
                        boxShadow: `0 0 12px ${COLORS.green}`,
                    }}
                />
                <span style={{ fontFamily: inter, fontSize: 16, color: COLORS.green, fontWeight: 600 }}>
                    Care Inspectorate Registered — CS2024381756
                </span>
            </div>
        </div>
    );
};

// ─── Scene 3: Services — Now Open ──────────────
export const SceneServices: React.FC = () => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();

    const services = [
        { name: "Care Homes", icon: "🏠", color: COLORS.blue },
        { name: "Supported Living", icon: "🤝", color: COLORS.green },
        { name: "Domiciliary Care", icon: "💙", color: COLORS.gold },
    ];

    const titleOpacity = interpolate(frame, [0, 0.5 * fps], [0, 1], {
        extrapolateRight: "clamp",
    });
    const titleY = interpolate(frame, [0, 0.5 * fps], [-30, 0], {
        extrapolateRight: "clamp",
    });

    return (
        <div
            style={{
                width: "100%",
                height: "100%",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                background: `linear-gradient(180deg, ${COLORS.darkBg} 0%, #0c1a3d 100%)`,
                position: "relative",
                overflow: "hidden",
            }}
        >
            {/* Background pattern */}
            <div
                style={{
                    position: "absolute",
                    inset: 0,
                    backgroundImage: `radial-gradient(circle at 1px 1px, ${COLORS.blue}08 1px, transparent 0)`,
                    backgroundSize: "40px 40px",
                }}
            />

            {/* Title */}
            <div
                style={{
                    opacity: titleOpacity,
                    transform: `translateY(${titleY}px)`,
                    textAlign: "center",
                    marginBottom: 50,
                }}
            >
                <div
                    style={{
                        fontFamily: inter,
                        fontSize: 18,
                        fontWeight: 600,
                        color: COLORS.gold,
                        letterSpacing: 4,
                        textTransform: "uppercase",
                        marginBottom: 12,
                    }}
                >
                    Now Open & Accepting Packages of Care
                </div>
                <div
                    style={{
                        fontFamily: playfair,
                        fontSize: 52,
                        fontWeight: 800,
                        color: COLORS.white,
                        lineHeight: 1.2,
                    }}
                >
                    All Wings are Live
                </div>
            </div>

            {/* Service cards */}
            <div style={{ display: "flex", gap: 30, position: "relative" }}>
                {services.map((service, i) => {
                    const delay = 0.6 * fps + i * 0.3 * fps;
                    const cardScale = spring({
                        frame: frame - delay,
                        fps,
                        config: { damping: 12, stiffness: 100 },
                    });
                    const safeScale = Math.max(0, cardScale);

                    return (
                        <div
                            key={service.name}
                            style={{
                                transform: `scale(${safeScale})`,
                                width: 260,
                                padding: "40px 30px",
                                background: `linear-gradient(135deg, ${service.color}15, ${service.color}08)`,
                                border: `1px solid ${service.color}40`,
                                borderRadius: 20,
                                textAlign: "center",
                                backdropFilter: "blur(10px)",
                            }}
                        >
                            <div style={{ fontSize: 56, marginBottom: 16 }}>{service.icon}</div>
                            <div
                                style={{
                                    fontFamily: inter,
                                    fontSize: 22,
                                    fontWeight: 700,
                                    color: COLORS.white,
                                    marginBottom: 10,
                                }}
                            >
                                {service.name}
                            </div>
                            <div
                                style={{
                                    width: 40,
                                    height: 3,
                                    background: service.color,
                                    margin: "0 auto 12px",
                                    borderRadius: 2,
                                }}
                            />
                            <div
                                style={{
                                    fontFamily: inter,
                                    fontSize: 14,
                                    color: `${COLORS.white}bb`,
                                    fontWeight: 400,
                                }}
                            >
                                Accepting referrals
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Bottom badge */}
            <Sequence from={Math.floor(2 * fps)} layout="none">
                <BottomTag text="Taking new packages of care across all services" />
            </Sequence>
        </div>
    );
};

const BottomTag: React.FC<{ text: string }> = ({ text }) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
    const opacity = interpolate(frame, [0, 0.4 * fps], [0, 1], { extrapolateRight: "clamp" });
    const y = interpolate(frame, [0, 0.4 * fps], [20, 0], { extrapolateRight: "clamp" });

    return (
        <div
            style={{
                position: "absolute",
                bottom: 60,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
                opacity,
                transform: `translateY(${y}px)`,
            }}
        >
            <div
                style={{
                    fontFamily: inter,
                    fontSize: 18,
                    color: COLORS.gold,
                    fontWeight: 600,
                    background: `${COLORS.gold}15`,
                    border: `1px solid ${COLORS.gold}30`,
                    borderRadius: 30,
                    padding: "12px 32px",
                }}
            >
                ✦ {text}
            </div>
        </div>
    );
};

// ─── Scene 4: We're Hiring ─────────────────────
export const SceneHiring: React.FC = () => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();

    const roles = [
        "Domiciliary Care Assistant",
        "Live-In Carer",
        "Senior Care Professional",
        "Care Coordinator",
        "Dementia Care Specialist",
        "Complex Care Nurse",
        "Support Worker",
    ];

    const titleOpacity = interpolate(frame, [0, 0.5 * fps], [0, 1], {
        extrapolateRight: "clamp",
    });

    return (
        <div
            style={{
                width: "100%",
                height: "100%",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                background: `linear-gradient(135deg, #0c1a3d 0%, ${COLORS.navy} 60%, #1e3a6e 100%)`,
                position: "relative",
                overflow: "hidden",
            }}
        >
            {/* Large background text */}
            <div
                style={{
                    position: "absolute",
                    top: "50%",
                    left: "50%",
                    transform: "translate(-50%, -50%)",
                    fontFamily: playfair,
                    fontSize: 300,
                    fontWeight: 800,
                    color: `${COLORS.blue}06`,
                    whiteSpace: "nowrap",
                    userSelect: "none",
                }}
            >
                HIRING
            </div>

            {/* Title */}
            <div
                style={{
                    opacity: titleOpacity,
                    textAlign: "center",
                    marginBottom: 40,
                    position: "relative",
                }}
            >
                <div
                    style={{
                        fontFamily: inter,
                        fontSize: 16,
                        fontWeight: 600,
                        color: COLORS.orange,
                        letterSpacing: 5,
                        textTransform: "uppercase",
                        marginBottom: 10,
                    }}
                >
                    Join Our Team
                </div>
                <div
                    style={{
                        fontFamily: playfair,
                        fontSize: 56,
                        fontWeight: 800,
                        color: COLORS.white,
                        lineHeight: 1.2,
                    }}
                >
                    We&apos;re Hiring!
                </div>
                <div
                    style={{
                        fontFamily: inter,
                        fontSize: 20,
                        color: `${COLORS.white}aa`,
                        marginTop: 12,
                        fontWeight: 400,
                    }}
                >
                    Multiple roles across Glasgow & surrounding areas
                </div>
            </div>

            {/* Roles grid */}
            <div
                style={{
                    display: "flex",
                    flexWrap: "wrap",
                    justifyContent: "center",
                    gap: 14,
                    maxWidth: 800,
                    position: "relative",
                }}
            >
                {roles.map((role, i) => {
                    const delay = 0.6 * fps + i * 0.12 * fps;
                    const roleScale = spring({
                        frame: frame - delay,
                        fps,
                        config: { damping: 15, stiffness: 120 },
                    });
                    const safeScale = Math.max(0, roleScale);
                    const colors = [COLORS.blue, COLORS.green, COLORS.gold, COLORS.orange, COLORS.blue, COLORS.red, COLORS.green];
                    const c = colors[i % colors.length];

                    return (
                        <div
                            key={role}
                            style={{
                                transform: `scale(${safeScale})`,
                                fontFamily: inter,
                                fontSize: 16,
                                fontWeight: 600,
                                color: COLORS.white,
                                background: `${c}20`,
                                border: `1px solid ${c}50`,
                                borderRadius: 12,
                                padding: "14px 24px",
                                display: "flex",
                                alignItems: "center",
                                gap: 8,
                            }}
                        >
                            <div
                                style={{
                                    width: 8,
                                    height: 8,
                                    borderRadius: "50%",
                                    background: c,
                                }}
                            />
                            {role}
                        </div>
                    );
                })}
            </div>

            {/* Benefits */}
            <Sequence from={Math.floor(2.2 * fps)} layout="none">
                <BenefitsRow />
            </Sequence>
        </div>
    );
};

const BenefitsRow: React.FC = () => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
    const benefits = ["Competitive Pay", "Paid Training", "Flexible Hours", "Career Progression"];
    const opacity = interpolate(frame, [0, 0.4 * fps], [0, 1], { extrapolateRight: "clamp" });

    return (
        <div
            style={{
                position: "absolute",
                bottom: 50,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
                gap: 30,
                opacity,
            }}
        >
            {benefits.map((b) => (
                <div
                    key={b}
                    style={{
                        fontFamily: inter,
                        fontSize: 14,
                        color: COLORS.gold,
                        fontWeight: 500,
                        display: "flex",
                        alignItems: "center",
                        gap: 6,
                    }}
                >
                    <span style={{ color: COLORS.green }}>✓</span> {b}
                </div>
            ))}
        </div>
    );
};

// ─── Scene 5: Coverage Areas ───────────────────
export const SceneCoverage: React.FC = () => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();

    const areas = [
        "Glasgow City", "East Dunbartonshire", "West Dunbartonshire",
        "South Lanarkshire", "North Lanarkshire", "East Renfrewshire",
        "Renfrewshire", "Inverclyde",
    ];

    const titleOpacity = interpolate(frame, [0, 0.5 * fps], [0, 1], { extrapolateRight: "clamp" });

    return (
        <div
            style={{
                width: "100%",
                height: "100%",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                background: `radial-gradient(ellipse at 30% 40%, ${COLORS.navy} 0%, ${COLORS.darkBg} 100%)`,
                position: "relative",
                overflow: "hidden",
            }}
        >
            {/* Subtle grid lines */}
            <div
                style={{
                    position: "absolute",
                    inset: 0,
                    backgroundImage: `
            linear-gradient(${COLORS.blue}08 1px, transparent 1px),
            linear-gradient(90deg, ${COLORS.blue}08 1px, transparent 1px)
          `,
                    backgroundSize: "60px 60px",
                }}
            />

            {/* Title */}
            <div style={{ opacity: titleOpacity, textAlign: "center", marginBottom: 50, position: "relative" }}>
                <div
                    style={{
                        fontFamily: inter,
                        fontSize: 16,
                        fontWeight: 600,
                        color: COLORS.blue,
                        letterSpacing: 4,
                        textTransform: "uppercase",
                        marginBottom: 12,
                    }}
                >
                    Coverage Area
                </div>
                <div
                    style={{
                        fontFamily: playfair,
                        fontSize: 48,
                        fontWeight: 800,
                        color: COLORS.white,
                        lineHeight: 1.2,
                    }}
                >
                    Glasgow & Beyond
                </div>
            </div>

            {/* Areas in a circular arrangement */}
            <div style={{ position: "relative", width: 600, height: 340 }}>
                {/* Center pin */}
                <div
                    style={{
                        position: "absolute",
                        top: "50%",
                        left: "50%",
                        transform: "translate(-50%, -50%)",
                        width: 100,
                        height: 100,
                        borderRadius: "50%",
                        background: `radial-gradient(circle, ${COLORS.blue}40, transparent)`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                    }}
                >
                    <div
                        style={{
                            fontFamily: inter,
                            fontSize: 13,
                            fontWeight: 700,
                            color: COLORS.gold,
                            textAlign: "center",
                        }}
                    >
                        📍<br />HQ
                    </div>
                </div>

                {areas.map((area, i) => {
                    const delay = 0.4 * fps + i * 0.15 * fps;
                    const areaOpacity = interpolate(frame, [delay, delay + 0.3 * fps], [0, 1], {
                        extrapolateLeft: "clamp",
                        extrapolateRight: "clamp",
                    });
                    const areaScale = spring({
                        frame: frame - delay,
                        fps,
                        config: { damping: 15 },
                    });
                    const safeScale = Math.max(0, areaScale);

                    // Position around center
                    const angle = (i / areas.length) * Math.PI * 2 - Math.PI / 2;
                    const radiusX = 260;
                    const radiusY = 140;
                    const x = Math.cos(angle) * radiusX + 300;
                    const y = Math.sin(angle) * radiusY + 170;

                    return (
                        <div
                            key={area}
                            style={{
                                position: "absolute",
                                left: x,
                                top: y,
                                transform: `translate(-50%, -50%) scale(${safeScale})`,
                                opacity: areaOpacity,
                                fontFamily: inter,
                                fontSize: 15,
                                fontWeight: 600,
                                color: COLORS.white,
                                background: `${COLORS.blue}20`,
                                border: `1px solid ${COLORS.blue}40`,
                                borderRadius: 10,
                                padding: "10px 18px",
                                whiteSpace: "nowrap",
                            }}
                        >
                            {area}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

// ─── Scene 6: Contact / CTA ───────────────────
export const SceneContact: React.FC = () => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();

    const logoScale = spring({ frame, fps, config: { damping: 15 } });
    const contentOpacity = interpolate(frame, [0.5 * fps, 1 * fps], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
    });

    const contactItems = [
        { icon: "📞", text: "+44 (0) 20 7123 4567 / +44 (0) 20 7123 4568" },
        { icon: "📧", text: "info@carebusiness.com" },
        { icon: "📍", text: "272 Bath Street, Glasgow, G2 4JR" },
        { icon: "🌐", text: "www.carebusiness.co.uk" },
    ];

    // Pulsing CTA
    const ctaPulse = interpolate(
        frame % Math.floor(1.5 * fps),
        [0, 0.75 * fps, 1.5 * fps],
        [1, 1.04, 1],
        { extrapolateRight: "clamp" }
    );

    return (
        <div
            style={{
                width: "100%",
                height: "100%",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                background: `linear-gradient(135deg, ${COLORS.darkBg} 0%, ${COLORS.navy} 50%, #1e3a6e 100%)`,
                position: "relative",
                overflow: "hidden",
            }}
        >
            {/* Decorative elements */}
            <div
                style={{
                    position: "absolute",
                    top: 40,
                    left: 40,
                    right: 40,
                    bottom: 40,
                    border: `1px solid ${COLORS.blue}15`,
                    borderRadius: 30,
                }}
            />
            <div
                style={{
                    position: "absolute",
                    top: 55,
                    left: 55,
                    right: 55,
                    bottom: 55,
                    border: `1px solid ${COLORS.gold}10`,
                    borderRadius: 24,
                }}
            />

            {/* Logo */}
            <div style={{ transform: `scale(${logoScale})`, marginBottom: 20 }}>
                <Img src={staticFile("care_logo.png")} style={{ width: 120, height: "auto" }} />
            </div>

            {/* Name */}
            <div style={{ opacity: contentOpacity, textAlign: "center" }}>
                <div
                    style={{
                        fontFamily: playfair,
                        fontSize: 38,
                        fontWeight: 800,
                        color: COLORS.white,
                        marginBottom: 4,
                    }}
                >
                    Care Business Group
                </div>
                <div
                    style={{
                        fontFamily: inter,
                        fontSize: 16,
                        color: COLORS.gold,
                        letterSpacing: 3,
                        textTransform: "uppercase",
                        fontWeight: 500,
                        marginBottom: 30,
                    }}
                >
                    Care at the Highest Standard
                </div>

                {/* Contact details */}
                <div
                    style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 14,
                        alignItems: "center",
                        marginBottom: 35,
                    }}
                >
                    {contactItems.map((item, i) => {
                        const itemDelay = 1 * fps + i * 0.2 * fps;
                        const itemOpacity = interpolate(frame, [itemDelay, itemDelay + 0.3 * fps], [0, 1], {
                            extrapolateLeft: "clamp",
                            extrapolateRight: "clamp",
                        });
                        return (
                            <div
                                key={item.text}
                                style={{
                                    opacity: itemOpacity,
                                    fontFamily: inter,
                                    fontSize: 20,
                                    color: `${COLORS.white}dd`,
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 12,
                                }}
                            >
                                <span style={{ fontSize: 22 }}>{item.icon}</span>
                                {item.text}
                            </div>
                        );
                    })}
                </div>

                {/* CTA */}
                <div
                    style={{
                        transform: `scale(${ctaPulse})`,
                        background: `linear-gradient(135deg, ${COLORS.gold}, ${COLORS.orange})`,
                        color: COLORS.white,
                        fontFamily: inter,
                        fontSize: 20,
                        fontWeight: 700,
                        padding: "16px 48px",
                        borderRadius: 50,
                        display: "inline-block",
                        boxShadow: `0 8px 32px ${COLORS.gold}40`,
                    }}
                >
                    Get in Touch Today
                </div>

                {/* Socials */}
                <Sequence from={Math.floor(2 * fps)} layout="none">
                    <SocialRow />
                </Sequence>
            </div>
        </div>
    );
};

const SocialRow: React.FC = () => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
    const opacity = interpolate(frame, [0, 0.4 * fps], [0, 1], { extrapolateRight: "clamp" });

    const socials = [
        { icon: "📘", name: "@carebusinesscare" },
        { icon: "💼", name: "Care Business Group" },
        { icon: "📷", name: "@carebusinesscare" },
    ];

    return (
        <div
            style={{
                position: "absolute",
                bottom: 50,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
                gap: 40,
                opacity,
            }}
        >
            {socials.map((s) => (
                <div
                    key={s.name}
                    style={{
                        fontFamily: inter,
                        fontSize: 14,
                        color: `${COLORS.white}88`,
                        display: "flex",
                        alignItems: "center",
                        gap: 6,
                    }}
                >
                    {s.icon} {s.name}
                </div>
            ))}
        </div>
    );
};
