import { beforeEach, expect, test, vi } from "vitest";
import { createClient } from "@/lib/supabase/client";
import { removePhoto, uploadPhoto } from "./savePhoto";
import { shrinkPhoto } from "./shrinkPhoto";

vi.mock("@/lib/supabase/client", () => ({ createClient: vi.fn() }));
vi.mock("./shrinkPhoto", async (original) => ({
  ...(await original<typeof import("./shrinkPhoto")>()),
  shrinkPhoto: vi.fn(),
}));

const upload = vi.fn();
const remove = vi.fn();
const updateUser = vi.fn();
const small = new Blob(["small"], { type: "image/jpeg" });
const photo = new File(["x"], "me.png", { type: "image/png" });

beforeEach(() => {
  vi.resetAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.mocked(shrinkPhoto).mockResolvedValue(small);
  upload.mockResolvedValue({ error: null });
  remove.mockResolvedValue({ error: null });
  updateUser.mockResolvedValue({ error: null });
  vi.mocked(createClient).mockReturnValue({
    auth: {
      getUser: async () => ({ data: { user: { id: "u1" } } }),
      updateUser,
    },
    storage: { from: () => ({ upload, remove }) },
  } as unknown as ReturnType<typeof createClient>);
});

test("uploads the small copy to the user's own path", async () => {
  expect(await uploadPhoto(photo)).toEqual({ error: null });
  expect(upload).toHaveBeenCalledWith(
    "u1/photo.jpg",
    small,
    expect.objectContaining({ upsert: true, contentType: "image/jpeg" }),
  );
  expect(updateUser).toHaveBeenCalledWith({
    data: { photo_version: expect.any(String) },
  });
});

test("refuses files that aren't photos, too big or broken", async () => {
  const svg = new File(["<svg/>"], "a.svg", { type: "image/svg+xml" });
  expect((await uploadPhoto(svg)).error).toMatch("JPG, PNG or WebP");

  const huge = new File(["x"], "a.png", { type: "image/png" });
  Object.defineProperty(huge, "size", { value: 16 * 1024 * 1024 });
  expect((await uploadPhoto(huge)).error).toMatch("over 15 MB");

  vi.mocked(shrinkPhoto).mockRejectedValue(new Error("bad image"));
  expect((await uploadPhoto(photo)).error).toMatch("couldn't open");

  expect(upload).not.toHaveBeenCalled();
});

test("keeps the account as it was when storage fails", async () => {
  upload.mockResolvedValue({ error: new Error("no") });
  remove.mockResolvedValue({ error: new Error("no") });

  expect((await uploadPhoto(photo)).error).toMatch("Couldn't upload");
  expect((await removePhoto()).error).toMatch("Couldn't remove");
  expect(updateUser).not.toHaveBeenCalled();
});

test("removing clears the photo from the account", async () => {
  expect(await removePhoto()).toEqual({ error: null });
  expect(remove).toHaveBeenCalledWith(["u1/photo.jpg"]);
  expect(updateUser).toHaveBeenCalledWith({ data: { photo_version: null } });
});
