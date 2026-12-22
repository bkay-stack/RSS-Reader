"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  changePasswordSchema,
  type TChangePasswordSchema,
} from "@/lib/validation/auth.schema";
import { changePassword } from "@/lib/supabase/auth.service";
import FormField from "./FormField";
import FormMessage from "./FormMessage";

export default function ChangePasswordForm() {
  const [showPasswords, setShowPasswords] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<TChangePasswordSchema>({
    resolver: zodResolver(changePasswordSchema),
  });

  const onSubmit = async (input: TChangePasswordSchema) => {
    setAuthError(null);
    setSuccessMessage(null);

    const { data, error } = await changePassword(input);

    if (error) {
      setAuthError(error);
      return;
    }

    setSuccessMessage(data?.message ?? null);
    reset();
  };

  const inputType = showPasswords ? "text" : "password";

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="flex flex-col gap-4">
      <FormMessage error={authError} success={successMessage} />

      <FormField
        {...register("currentPassword")}
        id="currentPassword"
        label="Current password"
        type={inputType}
        autoComplete="current-password"
        error={errors.currentPassword?.message}
      />
      <FormField
        {...register("password")}
        id="password"
        label="New password"
        type={inputType}
        autoComplete="new-password"
        placeholder="Minimum 8 characters"
        error={errors.password?.message}
      />
      <FormField
        {...register("confirmPassword")}
        id="confirmPassword"
        label="Confirm new password"
        type={inputType}
        autoComplete="new-password"
        error={errors.confirmPassword?.message}
      />

      <label className="flex items-center gap-2 text-sm text-text-secondary">
        <input
          type="checkbox"
          checked={showPasswords}
          onChange={(event) => setShowPasswords(event.target.checked)}
          className="accent-accent"
        />
        Show passwords
      </label>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-md bg-accent py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50">
        {isSubmitting ? "Saving..." : "Change password"}
      </button>
    </form>
  );
}
