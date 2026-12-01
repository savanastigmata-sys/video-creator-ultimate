import fs from "node:fs";
import path from "node:path";

const apiKey = process.env.ELEVENLABS_API_KEY;
const voiceId = process.env.ELEVENLABS_VOICE_ID;

if (!apiKey || !voiceId) {
  throw new Error(
    "Missing ELEVENLABS_API_KEY or ELEVENLABS_VOICE_ID"
  );
}

const data = JSON.parse(
  fs.readFileSync("src/data.json", "utf8")
);

const narration = data.scenes
  .map((scene) => scene.body.trim())
  .join(" ");

if (!narration) {
  throw new Error("Narration text is empty");
}

console.log("Generating ElevenLabs voice...");

const response = await fetch(
  `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`,
  {
    method: "POST",
    headers: {
      "xi-api-key": apiKey,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      text: narration,
      model_id: "eleven_multilingual_v2"
    })
  }
);

if (!response.ok) {
  const error = await response.text();
  throw new Error(
    `ElevenLabs error ${response.status}: ${error}`
  );
}

const audio = Buffer.from(
  await response.arrayBuffer()
);

fs.mkdirSync("public", { recursive: true });

fs.writeFileSync("public/voice.mp3", audio);

console.log(
  `Voice generated successfully: ${audio.length} bytes`
);
