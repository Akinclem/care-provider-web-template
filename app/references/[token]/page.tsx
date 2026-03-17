import type { Metadata } from "next";
import ReferenceForm from "./ReferenceForm";

export const metadata: Metadata = {
    title: "Employment Reference Form — Zenith Assure Care Group",
    description: "Complete an employment reference for a Zenith Assure Care Group applicant.",
};

export default function ReferenceTokenPage() {
    return <ReferenceForm />;
}
