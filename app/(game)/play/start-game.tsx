"use client";

import { useEffect } from "react";
import { keepForOffline, pageScripts } from "./offline";

/**
 * Loads the game once the page is on screen. The game touches the canvas as soon
 * as it loads, so it can never run on the server.
 */
export function StartGame() {
  useEffect(() => {
    const scripts = pageScripts();
    const started = import("@/packages/game/js/main.js");
    started.then(() => keepForOffline(scripts)).catch(console.warn);
    started.catch((error) => {
      console.error(error);
      const status = document.getElementById("goal");
      if (status?.textContent === "Loading the island") {
        status.textContent = "The island did not load. Refresh the page to try again.";
      }
    });
  }, []);

  return null;
}
