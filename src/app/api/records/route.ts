import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { AttendanceRecord } from '@/models/Attendance';

export async function GET() {
  try {
    await dbConnect();

    const records = await AttendanceRecord.find({}).sort({ date: -1, updatedAt: -1 });

    // Group records by date
    const groupedRecords: Record<string, Record<string, string>> = {};
    records.forEach(record => {
      if (!groupedRecords[record.date]) {
        groupedRecords[record.date] = {};
      }
      groupedRecords[record.date][record.memberId] = record.status;
    });

    const formattedRecords = Object.entries(groupedRecords).map(([date, statuses]) => ({
      date,
      statuses
    }));

    return NextResponse.json({ success: true, data: formattedRecords });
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
    const { date, memberId, status } = body;

    if (!date || !memberId || !status) {
      return NextResponse.json({
        success: false,
        error: 'Date, memberId, and status are required'
      }, { status: 400 });
    }

    // Use upsert to update or create
    const record = await AttendanceRecord.findOneAndUpdate(
      { date, memberId },
      { status, updatedAt: new Date() },
      { upsert: true, new: true }
    );

    return NextResponse.json({ success: true, data: record }, { status: 201 });
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'An error occurred'
    }, { status: 400 });
  }
}