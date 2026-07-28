import type { Metadata } from "next";
import ReferenceForm from "./ReferenceForm";

export const metadata: Metadata = {
    title: "Employment Reference Form — Care Business Group",
    description: "Complete an employment reference for a Care Business Group applicant.",
};

export default async function ReferenceTokenPage({ params }: { params: Promise<{ token: string }> }) {
    const { token } = await params;
    return <ReferenceForm initialToken={token} />;
}
