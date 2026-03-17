"""Generate voiceover audio clips for Zenith Assure video advert."""
import asyncio
import edge_tts

VOICE = "en-GB-SoniaNeural"  # Warm, professional British female voice
OUTPUT_DIR = "video-advert/public/voiceover"

SCENES = [
    {
        "file": "scene1-opening.mp3",
        "text": "Zenith Assure Care Group.",
    },
    {
        "file": "scene2-live.mp3",
        "text": (
            "We are live! Now serving Glasgow and surrounding councils."
        ),
    },
    {
        "file": "scene3-services.mp3",
        "text": (
            "Care homes, supported living, and domiciliary care. "
            "All wings open. Accepting packages of care."
        ),
    },
    {
        "file": "scene4-hiring.mp3",
        "text": (
            "We're hiring! Care assistants, live-in carers, "
            "nurses, coordinators, and more. Join our team today."
        ),
    },
    {
        "file": "scene5-coverage.mp3",
        "text": (
            "Covering Glasgow, Lanarkshire, Dunbartonshire, "
            "Renfrewshire, and beyond."
        ),
    },
    {
        "file": "scene6-contact.mp3",
        "text": (
            "Call 0141, 374, 0820. "
            "Care at the highest standard."
        ),
    },
]


async def generate():
    for scene in SCENES:
        print(f"Generating {scene['file']}...")
        communicate = edge_tts.Communicate(
            text=scene["text"],
            voice=VOICE,
            rate="-5%",
            pitch="+0Hz",
        )
        await communicate.save(f"{OUTPUT_DIR}/{scene['file']}")
        print(f"  Done: {scene['file']}")

    print("\nAll voiceover clips generated!")


asyncio.run(generate())
