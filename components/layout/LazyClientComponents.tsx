"use client";

import dynamic from "next/dynamic";

const BackToTop = dynamic(() => import("@/components/ui/BackToTop").then((m) => m.BackToTop), { ssr: false });
const ChatWidget = dynamic(() => import("@/components/ChatWidget").then((m) => m.ChatWidget), { ssr: false });

export function LazyClientComponents() {
  return (
    <>
      <BackToTop />
      <ChatWidget />
    </>
  );
}
