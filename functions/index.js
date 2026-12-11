import { defineSecret } from "firebase-functions/params";
import { onRequest } from "firebase-functions/v2/https";
import {
  albumArtHandler,
  whatsPlayingHandler,
} from "./whats-playing.js";

const lastFmApiKey = defineSecret("LASTFM_API_KEY");

const sharedOptions = {
  region: "us-west1",
  timeoutSeconds: 5,
  memory: "256MiB",
  maxInstances: 3,
  concurrency: 40,
  cors: false,
};

export const whatsPlaying = onRequest(
  { ...sharedOptions, secrets: [lastFmApiKey] },
  whatsPlayingHandler,
);

export const albumArt = onRequest(
  sharedOptions,
  albumArtHandler,
);
