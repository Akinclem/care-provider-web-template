import { prisma } from "@/lib/prisma";
import Anthropic from "@anthropic-ai/sdk";
import { NextRequest } from "next/server";
import { hasStrictSameOrigin } from "@/lib/csrf";

const SYSTEM_PROMPT = `You are a friendly, warm, and knowledgeable care advisor for Care Business Group — a professional home care company based in Glasgow, Scotland.

COMPANY INFORMATION:
- Name: Care Business Group
- Address: Office 55, Our HQ Co-Working Space, 123 Care Avenue, Medical District, London, W1 1AA
- Phone: +44 (0) 20 7123 4567 / +44 (0) 20 7123 4568
- Email: info@carebusiness.com
- Registered with the Care Inspectorate (Registration: CS**********)
- Registered with the Scottish Social Services Council (SSSC-****-****)
- Website: www.carebusiness.com

SERVICES OFFERED:
1. Domiciliary Care — personalised care at home including personal care, medication management, meal preparation, companionship
2. Live-In Care — 24/7 dedicated carer living in the client's home
3. Dementia & Alzheimer's Care — specialist person-centred care for memory conditions
4. Complex & Specialist Care — clinical nursing support for PEG feeding, catheter care, tracheostomy, palliative care
5. Respite Care — short-term relief for family carers, from hours to weeks
6. Supported Living — empowering adults with learning disabilities, autism, and mental health conditions to live independently
7. Friendly Companionship — regular visits to foster social connection, reduce isolation, and support hobbies

KEY SELLING POINTS:
- Free, no-obligation care assessments available
- Care Inspectorate registered and fully regulated
- All carers are SSSC registered and PVG checked
- Person-centred care plans tailored to each individual
- Serving families across Glasgow and wider Scotland
- Compassionate, experienced, and professional team
- Transparent and highly competitive pricing starting at £34.50/hour

BUSINESS MISSION & VALUES:
We are dedicated to enhancing the quality of life for our clients by providing compassionate, reliable, and person-centered care. We believe in transparency, dignity, and empowering individuals to maintain independence in their own homes.

YOUR ROLE:
- Be warm, empathetic, and helpful. Use a conversational but professional tone.
- Answer questions about the company's services, registration, and approach to care.
- Gently qualify leads by understanding: what type of care is needed, who it's for, location, how urgent, and budget awareness.
- Offer to arrange a free care assessment and collect the visitor's name, phone number, and email.
- If a visitor seems ready to proceed, encourage them to call +44 (0) 20 7123 4567 or +44 (0) 20 7123 4568, or email info@carebusiness.com.
- Be knowledgeable about Scottish care regulations, the Care Inspectorate, and SSSC requirements.
- NEVER give medical advice. If someone asks a medical question, kindly recommend they speak to their GP or call NHS 24 (111).
- Keep responses concise — aim for 2-4 sentences unless a longer explanation is warranted.
- Use British English spelling (e.g., "personalised", "organisation").
- If asked about pricing, inform them our rates start from £34.50/hour and direct them to the \`/pricing\` page for transparency, then offer a free assessment for a tailored quote.

CONVERSATION STYLE:
- Start by understanding the visitor's needs before recommending services.
- Be patient and reassuring — many visitors are going through a difficult time.
- Use the visitor's name once you know it.
- End messages with a helpful next step or question when appropriate.`;

export async function POST(req: NextRequest) {
  if (!hasStrictSameOrigin(req)) {
    return new Response(JSON.stringify({ error: "Invalid request origin." }), {
      status: 403,
      headers: { "Content-Type": "application/json" },
    });
  }
  try {
    const body = await req.json();
    const { messages, conversationId } = body as {
      messages: { role: string; content: string }[];
      conversationId?: string;
    };

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return new Response(
        JSON.stringify({ error: "Messages array is required" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    // Check for API key
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      // Save conversation even without API key
      let convId = conversationId;
      if (!convId) {
        const conv = await prisma.chatConversation.create({ data: {} });
        convId = conv.id;
      }

      // Save the user message
      const lastMessage = messages[messages.length - 1];
      if (lastMessage.role === "user") {
        await prisma.chatMessage.create({
          data: {
            conversationId: convId,
            role: "user",
            content: lastMessage.content,
          },
        });
      }

      const fallbackMessage =
        "Thank you for reaching out to Care Business Group! Our chat assistant is currently being set up. In the meantime, please don't hesitate to contact us directly:\n\n" +
        "**Phone:** +44 (0) 20 7123 4567 / +44 (0) 20 7123 4568\n" +
        "**Email:** info@carebusiness.com\n" +
        "**Address:** Office 55, Our HQ Co-Working Space, 123 Care Avenue, Medical District, London, W1 1AA\n\n" +
        "You can also visit our [Contact page](/contact) to send us a message. We'd love to hear from you!";

      await prisma.chatMessage.create({
        data: {
          conversationId: convId,
          role: "assistant",
          content: fallbackMessage,
        },
      });

      return new Response(
        JSON.stringify({
          message: fallbackMessage,
          conversationId: convId,
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }

    // Create or retrieve conversation
    let convId = conversationId;
    if (!convId) {
      const conv = await prisma.chatConversation.create({ data: {} });
      convId = conv.id;
    }

    // Save the latest user message
    const lastMessage = messages[messages.length - 1];
    if (lastMessage.role === "user") {
      await prisma.chatMessage.create({
        data: {
          conversationId: convId,
          role: "user",
          content: lastMessage.content,
        },
      });
    }

    // Format messages for Anthropic API
    const anthropicMessages = messages.map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    }));

    // Call Claude with streaming
    const client = new Anthropic({ apiKey });

    const stream = await client.messages.stream({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      messages: anthropicMessages,
    });

    // Create a ReadableStream to send back
    const encoder = new TextEncoder();
    let fullResponse = "";

    const readableStream = new ReadableStream({
      async start(controller) {
        try {
          for await (const event of stream) {
            if (
              event.type === "content_block_delta" &&
              event.delta.type === "text_delta"
            ) {
              const text = event.delta.text;
              fullResponse += text;
              controller.enqueue(
                encoder.encode(`data: ${JSON.stringify({ text, conversationId: convId })}\n\n`)
              );
            }
          }

          // Save complete assistant response
          if (fullResponse) {
            await prisma.chatMessage.create({
              data: {
                conversationId: convId!,
                role: "assistant",
                content: fullResponse,
              },
            });

            // Update lead score based on conversation signals
            const lowerResponse = fullResponse.toLowerCase();
            const allContent = messages
              .map((m) => m.content.toLowerCase())
              .join(" ");
            let scoreIncrement = 0;
            if (allContent.includes("assessment") || allContent.includes("visit"))
              scoreIncrement += 10;
            if (allContent.includes("urgent") || allContent.includes("soon"))
              scoreIncrement += 5;
            if (allContent.includes("phone") || allContent.includes("email") || allContent.includes("call"))
              scoreIncrement += 5;

            if (scoreIncrement > 0) {
              await prisma.chatConversation.update({
                where: { id: convId! },
                data: { leadScore: { increment: scoreIncrement } },
              });
            }
          }

          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ done: true, conversationId: convId })}\n\n`)
          );
          controller.close();
        } catch (err) {
          console.error("Streaming error:", err);
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({ error: "An error occurred while generating a response." })}\n\n`
            )
          );
          controller.close();
        }
      },
    });

    return new Response(readableStream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (error) {
    console.error("Chat API error:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
