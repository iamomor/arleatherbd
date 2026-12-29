"use client";
import { SignUp } from "@clerk/nextjs";
import { clerkOn } from "@/components/store";
import { PageHead } from "@/components/ui";

export default function SignUpPage() {
  return (
    <>
      <PageHead eyebrow="Join AR Leather" title="Create Account" sub="Track your orders and check out faster. Guest COD checkout always stays available." />
      <section className="flex justify-center px-4 pb-16">
        {clerkOn ? <SignUp /> : (
          <div className="max-w-md rounded-lg border border-[#b08a4f]/40 bg-[#f8f3ea] p-6 text-sm leading-relaxed">
            <b>Demo mode:</b> Clerk keys are not configured yet. Add them in Vercel (see README) to enable customer accounts.
          </div>
        )}
      </section>
    </>
  );
}
