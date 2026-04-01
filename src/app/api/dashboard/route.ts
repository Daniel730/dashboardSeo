import { NextRequest, NextResponse } from 'next/server';
import { aggregateTrafficData } from '@/services/traffic';

export async function GET(req: NextRequest) {
  // For MVP, we'll use a placeholder user ID
  // In a full implementation, this would be extracted from the session (e.g., via NextAuth.js)
  const userId = 'placeholder-user-id';

  try {
    const data = await aggregateTrafficData(userId);
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
