"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Mail } from "lucide-react";
import SettingsSection from "./SettingsSection";
import SettingSwitch from "./SettingSwitch";

type DigestState = { isAvailable: boolean; isOn: boolean };

const DIGEST_KEY = ["digest-setting"];

async function loadDigest(): Promise<DigestState> {
  const response = await fetch("/api/digest", { cache: "no-store" });
  if (!response.ok) throw new Error("Couldn't load the digest setting");
  return response.json();
}

async function saveDigest(isOn: boolean): Promise<DigestState> {
  const { timeZone } = Intl.DateTimeFormat().resolvedOptions();
  const response = await fetch("/api/digest", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ isOn, timeZone }),
  });
  if (!response.ok) throw new Error("Couldn't save the digest setting");
  return response.json();
}

// The daily digest email switch. Hidden for people who can't get the email yet.
export default function DigestSetting() {
  const queryClient = useQueryClient();
  const { data } = useQuery({ queryKey: DIGEST_KEY, queryFn: loadDigest });
  const { mutate, variables, isPending, isError } = useMutation({
    mutationFn: saveDigest,
    onSuccess: (state) => queryClient.setQueryData(DIGEST_KEY, state),
  });

  if (!data?.isAvailable) return null;

  return (
    <SettingsSection title="Email" icon={<Mail className="h-4 w-4" />}>
      <SettingSwitch
        title="Daily digest email"
        description="Unread articles from the last 24 hours, once a day after 6 AM your time. It can arrive a few hours later."
        checked={isPending ? variables : data.isOn}
        disabled={isPending}
        onChange={mutate}
      />
      {isError && (
        <p role="alert" className="px-4 pb-4 text-xs text-error">
          Couldn&apos;t save. Try again.
        </p>
      )}
    </SettingsSection>
  );
}
