import { NextResponse } from "next/server";
import { cardTarget } from "@/lib/review-cards";

// Target of the numbered review cards sold to clients: /c/101 -> that client's Google review page.
// 307, never 308, for the same reason as /bewertung: a permanent redirect is cached by the phone
// that scanned it, and the destination must stay changeable.
export const dynamic = "force-dynamic";

export async function GET(request: Request, { params }: { params: Promise<{ nr: string }> }) {
  const { nr } = await params;
  return NextResponse.redirect(new URL(cardTarget(nr), request.url), 307);
}
