// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { removePhoto, uploadPhoto } from "@/lib/account/savePhoto";
import type { Account } from "@/lib/account/getAccount";
import ProfileHeader from "./ProfileHeader";

const refresh = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));
vi.mock("@/lib/account/savePhoto", () => ({
  uploadPhoto: vi.fn(),
  removePhoto: vi.fn(),
}));

const account: Account = {
  name: "Ada Lovelace",
  email: "ada@example.com",
  initials: "AL",
  photoUrl: null,
  isGuest: false,
};
const withPhoto = { ...account, photoUrl: "/api/profile-photo?v=1" };
const photo = new File(["x"], "me.png", { type: "image/png" });

const pick = (file: File) =>
  userEvent.upload(screen.getByLabelText("Choose a profile photo"), file);

beforeEach(() => {
  vi.resetAllMocks();
});

afterEach(() => {
  vi.useRealTimers();
});

test("uploads the chosen photo, then refreshes the page", async () => {
  vi.mocked(uploadPhoto).mockResolvedValue({ error: null });
  render(<ProfileHeader account={account} />);
  expect(screen.queryByRole("button", { name: "Remove" })).toBeNull();

  await pick(photo);

  expect(uploadPhoto).toHaveBeenCalledWith(photo);
  expect(await screen.findByRole("status")).toHaveTextContent("Photo saved.");
  expect(refresh).toHaveBeenCalled();
});

test("shows why an upload failed and allows another try", async () => {
  vi.mocked(uploadPhoto).mockResolvedValue({ error: "Too big" });
  render(<ProfileHeader account={account} />);
  await pick(photo);

  expect(await screen.findByRole("alert")).toHaveTextContent("Too big");
  expect(refresh).not.toHaveBeenCalled();
  expect(screen.getByRole("button", { name: "Upload photo" })).toBeEnabled();
});

test("hides the success message after a few seconds, but keeps errors", async () => {
  vi.useFakeTimers();
  render(<ProfileHeader account={account} />);
  const input = screen.getByLabelText("Choose a profile photo");
  const upload = () =>
    act(async () => {
      fireEvent.change(input, { target: { files: [photo] } });
    });
  const wait = (ms: number) => act(async () => vi.advanceTimersByTime(ms));

  vi.mocked(uploadPhoto).mockResolvedValue({ error: null });
  await upload();
  await wait(4000);
  expect(screen.getByRole("status")).toBeInTheDocument();
  await wait(1000);
  expect(screen.queryByRole("status")).toBeNull();

  vi.mocked(uploadPhoto).mockResolvedValue({ error: "Too big" });
  await upload();
  await wait(60_000);
  expect(screen.getByRole("alert")).toHaveTextContent("Too big");
});

test("removes the photo", async () => {
  vi.mocked(removePhoto).mockResolvedValue({ error: null });
  render(<ProfileHeader account={withPhoto} />);
  await userEvent.click(screen.getByRole("button", { name: "Remove" }));

  expect(await screen.findByRole("status")).toHaveTextContent("Photo removed.");
  expect(refresh).toHaveBeenCalled();
});

test("falls back to the initials when the photo can't load", () => {
  const { container } = render(<ProfileHeader account={withPhoto} />);
  expect(screen.queryByText("AL")).toBeNull();

  fireEvent.error(container.querySelector("img")!);
  expect(screen.getByText("AL")).toBeInTheDocument();
});

test("guests get no upload button", () => {
  render(<ProfileHeader account={{ ...account, isGuest: true }} />);
  expect(screen.queryByRole("button")).toBeNull();
});
