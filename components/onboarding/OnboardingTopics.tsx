"use client";

import { useRouter } from "next/navigation";
import CategoryPicker from "./CategoryPicker";

// Onboarding step 1: pick topics, then go to step 2.
export default function OnboardingTopics({
  initialSelected,
}: {
  initialSelected: string[];
}) {
  const router = useRouter();

  return (
    <CategoryPicker
      initialSelected={initialSelected}
      submitLabel="Continue"
      onSaved={() => router.push("/onboarding/step-2")}
    />
  );
}
