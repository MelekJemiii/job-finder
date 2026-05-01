import { NextResponse } from 'next/server';

export async function POST() {
  const response = NextResponse.json({ data: null, error: null, message: 'Logged out' });
  response.cookies.delete('auth_token');
  return response;
}