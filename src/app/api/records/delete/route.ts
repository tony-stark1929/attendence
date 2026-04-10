import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { AttendanceRecord } from '@/models/Attendance';

export async function DELETE(request: NextRequest) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);
    const recordId = searchParams.get('id');
    const date = searchParams.get('date');
    const memberId = searchParams.get('memberId');

    // Delete specific record by ID
    if (recordId) {
      const deleted = await AttendanceRecord.findByIdAndDelete(recordId);
      if (!deleted) {
        return NextResponse.json({ success: false, error: 'Record not found' }, { status: 404 });
      }
      return NextResponse.json({ success: true, data: deleted });
    }

    // Delete all records for a specific date and member
    if (date && memberId) {
      const deleted = await AttendanceRecord.findOneAndDelete({ date, memberId });
      if (!deleted) {
        return NextResponse.json({ success: false, error: 'Record not found' }, { status: 404 });
      }
      return NextResponse.json({ success: true, data: deleted });
    }

    // Delete all records for a specific date
    if (date) {
      const result = await AttendanceRecord.deleteMany({ date });
      return NextResponse.json({ success: true, data: { deletedCount: result.deletedCount } });
    }

    // Delete all records for a specific member
    if (memberId) {
      const result = await AttendanceRecord.deleteMany({ memberId });
      return NextResponse.json({ success: true, data: { deletedCount: result.deletedCount } });
    }

    // Delete all records
    const result = await AttendanceRecord.deleteMany({});
    return NextResponse.json({ success: true, data: { deletedCount: result.deletedCount } });
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'An error occurred'
    }, { status: 500 });
  }
}