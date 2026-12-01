import fs from "node:fs";

const apiKey = process.env.ELEVENLABS_API_KEY;
const voiceId = process.env.ELEVENLABS_VOICE_ID;
const fps = 30;

if (!apiKey || !voiceId) {
  throw new Error("Missing ELEVENLABS_API_KEY or ELEVENLABS_VOICE_ID");
}

const data = JSON.parse(fs.readFileSync("src/data.json", "utf8"));
const sceneTexts = data.scenes.map((scene) => scene.body.trim());
const narration = sceneTexts.join(" ");

if (!narration) {
  throw new Error("Narration text is empty");
}

console.log("Generating ElevenLabs voice with timestamp alignment...");

const response = await fetch(
  `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}/with-timestamps?output_format=mp3_44100_128`,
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
  throw new Error(`ElevenLabs error ${response.status}: ${error}`);
}

const result = await response.json();
if (!result.audio_base64 || !result.alignment) {
  throw new Error("ElevenLabs response did not include audio or alignment data");
}

const audio = Buffer.from(result.audio_base64, "base64");
fs.mkdirSync("public", { recursive: true });
fs.writeFileSync("public/voice.mp3", audio);

const alignment = result.alignment;
const characters = alignment.characters;
const starts = alignment.character_start_times_seconds;
const ends = alignment.character_end_times_seconds;

if (!Array.isArray(characters) || !Array.isArray(starts) || !Array.isArray(ends) ||
    characters.length !== starts.length || characters.length !== ends.length) {
  throw new Error("ElevenLabs returned invalid character alignment arrays");
}

let cursor = 0;
const timedScenes = data.scenes.map((scene, index) => {
  const chars = Array.from(sceneTexts[index]);
  while (cursor < characters.length && characters[cursor].trim() === "") cursor++;

  const startIndex = cursor;
  const expected = chars;

  for (const char of expected) {
    if (cursor >= characters.length || characters[cursor] !== char) {
      throw new Error("Could not align narration text to ElevenLabs timestamps");
    }
    cursor++;
  }

  const startSeconds = starts[startIndex];
  const endSeconds = ends[cursor - 1];

  return {
    ...scene,
    start: Math.max(0, Math.floor(startSeconds * fps)),
    end: Math.max(1, Math.ceil(endSeconds * fps)),
    captionStart: startSeconds,
    captionEnd: endSeconds
  };
});

const audioDuration = ends[ends.length - 1];
const durationInFrames = Math.ceil((audioDuration + 0.8) * fps);

for (let i = 0; i < timedScenes.length; i++) {
  timedScenes[i].start = Math.max(0, Math.floor(timedScenes[i].captionStart * fps));
  timedScenes[i].end = i < timedScenes.length - 1
    ? Math.max(timedScenes[i].start + 1, Math.floor(timedScenes[i + 1].captionStart * fps))
    : durationInFrames;
}

const captions = timedScenes.map((scene) => ({
  start: Math.max(0, Math.floor(scene.captionStart * fps)),
  end: Math.min(durationInFrames, Math.ceil((scene.captionEnd + 0.25) * fps)),
  text: scene.subtitle
}));

data.durationInFrames = durationInFrames;
data.scenes = timedScenes.map(({ captionStart, captionEnd, ...scene }) => scene);
fs.writeFileSync("src/data.json", JSON.stringify(data, null, 2) + "\\n");
fs.writeFileSync("src/captions.json", JSON.stringify(captions, null, 2) + "\\n");

console.log(`Voice generated: ${audio.length} bytes`);
console.log(`Aligned ${captions.length} Indonesian subtitles; video duration: ${(durationInFrames / fps).toFixed(2)} seconds`);
