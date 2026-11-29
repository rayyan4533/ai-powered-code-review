import type { Metadata } from "next";

import { GithubSignInForm } from "@/features/auth/components/github-sign-in-form";
import { noAuthRequired } from "@/features/auth/actions";

export const metadata: Metadata = {
    title: "Sign in",
    description: "Sign in to RayCode AI Reviewer with your GitHub account.",
};

type SignInPageProps = {
    searchParams: Promise<{ callbackUrl?: string }>;
};

const SignInPage = async ({ searchParams }: SignInPageProps) => {
    await noAuthRequired();
    const { callbackUrl } = await searchParams;

    return (
        <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-3">
                <p className="eyebrow">Sign in</p>
                <h1 className="font-semibold text-4xl uppercase leading-[0.95] tracking-tight">
                    Welcome <span className="text-outline">back.</span>
                </h1>
                <p className="text-muted-foreground text-sm">
                    Sign in with GitHub to review and manage your code.
                </p>
            </div>

            <GithubSignInForm callbackUrl={callbackUrl} />

            <p className="pt-6 border-border border-t text-muted-foreground text-xs leading-relaxed">
                We only request the permissions needed to identify your account. You can revoke access anytime from
                your GitHub settings.
            </p>
        </div>
    );
};

export default SignInPage;
