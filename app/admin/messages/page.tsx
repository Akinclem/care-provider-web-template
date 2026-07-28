import { Metadata } from "next";
import { MessagesClient } from "./MessagesClient";

export const metadata: Metadata = {
    title: "Message Inbox | Admin | Care Business",
};

export default function AdminMessagesPage() {
    return <MessagesClient />;
}
