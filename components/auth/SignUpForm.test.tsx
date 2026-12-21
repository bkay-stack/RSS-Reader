// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import { registerAccount } from "@/lib/supabase/auth.service";
import { signupSchema } from "@/lib/validation/auth.schema";
import SignUpForm from "./SignUpForm";

vi.mock("@/lib/supabase/auth.service", () => ({
  registerAccount: vi.fn(),
  signInWithGoogle: vi.fn(),
  signInWithGithub: vi.fn(),
}));

type RegisterResult = Awaited<ReturnType<typeof registerAccount>>;

function mockRegister(error: string | null) {
  vi.mocked(registerAccount).mockResolvedValue({
    data: { message: "Check your inbox" },
    error,
  } as unknown as RegisterResult);
}

async function fillAndSubmit() {
  await userEvent.type(screen.getByLabelText("Full name"), "Kevin Obi");
  await userEvent.type(screen.getByLabelText("Email address"), "kevin@example.com");
  await userEvent.type(screen.getByLabelText("Password"), "Passw0rd!23");
  await userEvent.click(screen.getByRole("button", { name: "Create account" }));
}

beforeEach(() => {
  vi.resetAllMocks();
});

test("blocks an empty form", async () => {
  render(<SignUpForm />);
  await userEvent.click(screen.getByRole("button", { name: "Create account" }));

  const result = signupSchema.safeParse({ name: "", email: "", password: "" });
  const message = result.error!.issues.find((i) => i.path[0] === "name")!.message;

  expect((await screen.findAllByText(message)).length).toBeGreaterThan(0);
  expect(registerAccount).not.toHaveBeenCalled();
});

test("shows password strength", async () => {
  render(<SignUpForm />);
  await userEvent.type(screen.getByLabelText("Password"), "Passw0rd!23");
  expect(screen.getByText("Strong strength")).toBeInTheDocument();
});

test("shows success and clears the form", async () => {
  mockRegister(null);
  render(<SignUpForm />);
  await fillAndSubmit();

  expect(await screen.findByRole("status")).toHaveTextContent("Check your inbox");
  expect(screen.getByLabelText("Full name")).toHaveValue("");
});

test("shows the server error", async () => {
  mockRegister("Email already used");
  render(<SignUpForm />);
  await fillAndSubmit();

  expect(await screen.findByRole("alert")).toHaveTextContent("Email already used");
});

test("reveals the password", async () => {
  render(<SignUpForm />);
  await userEvent.click(screen.getByRole("button", { name: "Show password" }));
  expect(screen.getByLabelText("Password")).toHaveAttribute("type", "text");
});
