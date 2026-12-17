import { NextResponse } from 'next/server';
import { supabase } from '@/utils/supabase';

// 동시 동기화 방지 잠금 (Supabase의 acquire_sync_lock / release_sync_lock 함수 호출).
export async function POST(req: Request) {
    try {
        const { action, locked_by } = await req.json();
        if (action === 'acquire') {
            const { data, error } = await supabase.rpc('acquire_sync_lock', { p_locked_by: locked_by, p_stale_seconds: 900 });
            if (error) return NextResponse.json({ success: false, error: error.message }, { status: 500 });
            return NextResponse.json({ success: true, acquired: !!data });
        }
        if (action === 'release') {
            const { error } = await supabase.rpc('release_sync_lock');
            if (error) return NextResponse.json({ success: false, error: error.message }, { status: 500 });
            return NextResponse.json({ success: true });
        }
        return NextResponse.json({ success: false, error: 'action은 acquire 또는 release여야 합니다.' }, { status: 400 });
    } catch (error) {
        return NextResponse.json({ success: false, error: error instanceof Error ? error.message : String(error) }, { status: 500 });
    }
}
