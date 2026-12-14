"use client";

import { use } from "react";
import { ChallengeForm } from "@/components/challenge-form";

export default function EditChallengePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <ChallengeForm challengeId={id} />;
}
