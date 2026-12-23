import { expect, test } from "vitest";
import { defaultSettings, parseSettings, settingsCookie } from "./settings";

test("reads back what it saved", () => {
  const settings = { ...defaultSettings, view: "card" as const, syncMinutes: 60 as const };
  const value = settingsCookie(settings).split(";")[0].split("=")[1];
  expect(parseSettings(decodeURIComponent(value))).toEqual(settings);
});

test.each([undefined, "", "not json", "null", "[]"])(
  "uses the defaults for %j",
  (value) => {
    expect(parseSettings(value)).toEqual(defaultSettings);
  },
);

test("one bad value doesn't lose the others", () => {
  expect(parseSettings('{"view":"huge","syncMinutes":1,"openInNewTab":false}')).toEqual({
    ...defaultSettings,
    openInNewTab: false,
  });
});
