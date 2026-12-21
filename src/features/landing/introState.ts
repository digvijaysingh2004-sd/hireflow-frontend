// Once per visit: going back to the home page must not play the preloader again
let played = false;

export const introPlayed = () => played;
export const markIntroPlayed = () => {
  played = true;
};

/** Seconds until the preloader starts to fade, and the opening may begin. */
export const INTRO_SECONDS = 1.5;
