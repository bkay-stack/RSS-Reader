// The app's text size, picked in Settings and saved in this browser.
// It is the size of normal text (text-sm) in px; all other text scales with it.
export const TEXT_SIZE = { min: 12, max: 20, default: 13 };

export const TEXT_SIZE_KEY = "text-size"; // in localStorage
export const TEXT_SIZE_VARIABLE = "--text-size"; // on <html>, read in globals.css

// Runs before the page is drawn, so saved text never changes size on screen.
// A missing or broken value is ignored, which leaves the default.
export const textSizeScript = `(function(){try{var s=Number(localStorage.getItem("${TEXT_SIZE_KEY}"));if(s>=${TEXT_SIZE.min}&&s<=${TEXT_SIZE.max})document.documentElement.style.setProperty("${TEXT_SIZE_VARIABLE}",s)}catch(e){}})()`;
