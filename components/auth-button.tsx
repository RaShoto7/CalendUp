"use client";
import { signIn, signOut, useSession } from "next-auth/react";
import { MotionButton } from "./button";

export function AuthButton({ variant = "primary" as const }) {
  const { status } = useSession();
  const isAuthed = status === "authenticated";

  return isAuthed ? (
    <MotionButton variant={variant} onClick={() => signOut({ callbackUrl: "/" })}>
      Se déconnecter
    </MotionButton>
  ) : (
    <MotionButton variant={variant} onClick={() => signIn("google", { callbackUrl: "/import" })}>
      Se connecter à Google
    </MotionButton>
  );
}
