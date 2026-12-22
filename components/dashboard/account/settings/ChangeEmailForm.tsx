"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  changeEmailSchema,
  type TChangeEmailSchema,
} from "@/lib/validation/auth.schema";
import { changeEmail } from "@/lib/supabase/auth.service";
import FormField from "./FormField";
import FormMessage from "./FormMessage";

type ChangeEmailFormProps = { currentEmail: string; pendingEmail?: string };

export default function ChangeEmailForm({
  currentEmail,
  pendingEmail,
}: ChangeEmailFormProps) {
  const [authError, setAuthError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<TChangeEmailSchema>({
    resolver: zodResolver(changeEmailSchema(currentEmail)),
  });

  const onSubmit = async ({ email }: TChangeEmailSchema) => {
    setAuthError(null);
    setSuccessMessage(null);

    const { data, error } = await changeEmail(email);

    if (error) {
      setAuthError(error);
      return;
    }

    setSuccessMessage(data?.message ?? null);
    reset();
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="flex flex-col gap-4">
      <p className="text-sm text-text-secondary">
        Your email is{" "}
        <strong className="break-all text-text-primary">{currentEmail}</strong>
      </p>

      {pendingEmail && !successMessage && (
        <p className="text-sm text-text-secondary">
          Waiting for you to confirm{" "}
          <strong className="break-all text-text-primary">
            {pendingEmail}
          </strong>
          . Link expired? Enter the address again to get a new one.
        </p>
      )}

      <FormMessage error={authError} success={successMessage} />

      <FormField
        {...register("email")}
        id="email"
        label="New email address"
        type="email"
        autoComplete="email"
        placeholder="you@example.com"
        error={errors.email?.message}
      />

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-md bg-accent py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50">
        {isSubmitting ? "Sending..." : "Send confirmation link"}
      </button>
    </form>
  );
}
