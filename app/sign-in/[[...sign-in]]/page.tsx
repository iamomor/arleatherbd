"use client";
import { SignIn } from "@clerk/nextjs";
import { clerkOn } from "@/components/store";
import { PageHead } from "@/components/ui";

export default function SignInPage() {
  return (
    <>
      <PageHead eyebrow="Welcome Back" title="Sign In" sub="Customers track orders here. Admins use the same sign-in — admin access is granted by role." />
      <section className="flex justify-center px-4 pb-16">
        {clerkOn ? <SignIn /> : (
          <div className="max-w-md rounded-lg border border-[#b08a4f]/40 bg-[#f8f3ea] p-6 text-sm leading-relaxed">
            <b>Demo mode:</b> Clerk keys are not configured yet, so sign-in is disabled and the shop runs with guest checkout.
            Add <code>NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY</code> and <code>CLERK_SECRET_KEY</code> in Vercel (see README) to enable customer accounts and role-based admin.
          </div>
        )}
      </section>
    </>
  );
}
