"use client";

import { useRouter } from "next/navigation";

export default function GenerateByIdPage() {
  const router = useRouter();
  // Legacy route — redirect to home
  router.replace("/");
  return null;
}
