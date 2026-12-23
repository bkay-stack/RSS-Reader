// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import { signInWithEmail, signInWithGoogle } from "@/lib/supabase/auth.service";
import { signinSchema } from "@/lib/validation/auth.schema";
import SignInForm from "./SignInForm";

const router = vi.hoisted(() => ({ replace: vi.fn(), refresh: vi.fn() }));

vi.mock("next/navigation", () => ({ useRouter: () => router }));
vi.mock("@/lib/supabase/auth.service", () => ({
  signInWithEmail: vi.fn(),
  signInWithGoogle: vi.fn(),
  signInWithGithub: vi.fn(),
}));

type SignInResult = Awaited<ReturnType<typeof signInWithEmail>>;

function mockSignIn(error: string | null) {
  vi.mocked(signInWithEmail).mockResolvedValue({ error } as SignInResult);
}

async function fillAndSubmit() {
  await userEvent.type(screen.getByLabelText("Email address"), "kevin@example.com");
  await userEvent.type(screen.getByLabelText("Password"), "Passw0rd!23");
  await userEvent.click(screen.getByRole("button", { name: "Sign in" }));
}

beforeEach(() => {
  vi.resetAllMocks();
});

test("blocks an empty form", async () => {
  render(<SignInForm />);
  await userEvent.click(screen.getByRole("button", { name: "Sign in" }));

  const result = signinSchema.safeParse({ email: "", password: "" });
  const message = result.error!.issues.find((i) => i.path[0] === "email")!.message;

  expect((await screen.findAllByText(message)).length).toBeGreaterThan(0);
  expect(signInWithEmail).not.toHaveBeenCalled();
});

test("signs in and goes to the dashboard", async () => {
  mockSignIn(null);
  render(<SignInForm />);
  await fillAndSubmit();

  expect(signInWithEmail).toHaveBeenCalledWith({
    email: "kevin@example.com",
    password: "Passw0rd!23",
  });
  await vi.waitFor(() => expect(router.replace).toHaveBeenCalledWith("/dashboard"));
});

test("shows the server error", async () => {
  mockSignIn("Wrong password");
  render(<SignInForm />);
  await fillAndSubmit();

  expect(await screen.findByRole("alert")).toHaveTextContent("Wrong password");
  expect(router.replace).not.toHaveBeenCalled();
});

test("reveals the password", async () => {
  render(<SignInForm />);
  await userEvent.click(screen.getByRole("button", { name: "Show password" }));
  expect(screen.getByLabelText("Password")).toHaveAttribute("type", "text");
});

test("shows a link error from the page", () => {
  render(<SignInForm linkError="Link expired" />);
  expect(screen.getByRole("alert")).toHaveTextContent("Link expired");
});

test("lets a guest switch to the account their Google login already has", async () => {
  vi.mocked(signInWithGoogle).mockResolvedValue({ data: null, error: null });
  render(<SignInForm accountExists />);

  expect(screen.getByRole("status")).toHaveTextContent("won't move over");
  await userEvent.click(
    screen.getByRole("button", { name: "Sign in to my account" }),
  );

  expect(signInWithGoogle).toHaveBeenCalledWith({ leaveGuest: true });
});

test("the normal Google button keeps guest data", async () => {
  vi.mocked(signInWithGoogle).mockResolvedValue({ data: null, error: null });
  render(<SignInForm />);
  await userEvent.click(screen.getByRole("button", { name: "Google" }));

  expect(signInWithGoogle).toHaveBeenCalledWith({ leaveGuest: false });
});
