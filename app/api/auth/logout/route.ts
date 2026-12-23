import { NextResponse } from 'next/server';

export async function POST() {
  const response = NextResponse.json({});
  response.cookies.delete('auth_token');
  return response;
}
