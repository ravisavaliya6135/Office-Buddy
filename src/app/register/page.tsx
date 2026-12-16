import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";

export const metadata = { title: "Create your account" };

export default function RegisterPage() {
  return <main className="grid-paper min-h-[calc(100svh-72px)]"><div className="shell flex justify-center py-12 sm:py-16"><Suspense fallback={<div className="card h-96 w-full max-w-[540px] skeleton" />}><AuthForm mode="register" /></Suspense></div></main>;
}
