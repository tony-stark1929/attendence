import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { Member } from '@/models/Attendance';
import { DEFAULT_MEMBERS } from '@/lib/store';


export async function GET() {
  try {
    await dbConnect();

    let members = await Member.find({}).sort({ createdAt: 1 });

    // If no members exist, seed with defaults
    if (members.length === 0) {
      members = await Member.insertMany(DEFAULT_MEMBERS);
    }

    return NextResponse.json({ success: true, data: members });
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'An error occurred'
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    const body = await request.json();
    const { name } = body;

    if (!name || typeof name !== 'string') {
      return NextResponse.json({ success: false, error: 'Name is required' }, { status: 400 });
    }

    const initials = name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
    const member = await Member.create({ name, emoji: initials });

    return NextResponse.json({ success: true, data: member }, { status: 201 });
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'An error occurred'
    }, { status: 400 });
  }
}