import type { Metadata } from "next";
import ProgressTracker from "@/components/onboarding/progress-tracker";
import OnboardingTopics from "@/components/onboarding/OnboardingTopics";
import { requireUser } from "@/lib/supabase/requireUser";
import { createClient } from "@/lib/supabase/server";
import { getSelectedTopics } from "@/lib/topics/getTopics";

export const metadata: Metadata = { title: "Pick your topics" };

export default async function OnboardingStep1Page() {
  const supabase = await createClient();
  const [selected] = await Promise.all([
    getSelectedTopics(supabase),
    requireUser(),
  ]);

  return (
    <>
      <ProgressTracker currentStep={1} totalSteps={2} />

      <section className="flex flex-1 flex-col px-6 max-w-3xl mx-auto w-full">
        <div className="flex flex-1 flex-col gap-6">
          <div className="rise-in">
            <h1 className="text-2xl font-bold">What do you want to read?</h1>
            <p className="mt-2 text-text-secondary">
              Pick a few topics that you are interested in and you can always
              change these later.
            </p>
          </div>

          <OnboardingTopics initialSelected={selected} />
        </div>
      </section>
    </>
  );
}
