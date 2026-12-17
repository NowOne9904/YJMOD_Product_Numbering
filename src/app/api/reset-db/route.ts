import { NextResponse } from 'next/server';
import { supabase } from '@/utils/supabase';

export async function POST(req: Request) {
    // 실수나 외부 호출로 DB가 비워지지 않도록 명시적인 확인 값을 요구한다 (전체 미러링 버튼에서만 보냄).
    const body = await req.json().catch(() => ({}));
    if (body?.confirm !== 'FULL_MIRROR') {
        return NextResponse.json({ success: false, error: '확인 값이 없어 초기화를 거부했습니다.' }, { status: 400 });
    }
    console.log('--- RESET-DB POST REQUEST RECEIVED ---');
    try {
        // Use a filter that matches everything. For serial ID, id > 0 is common.
        // Or not('id', 'is', null) is more universal.
        const { error } = await supabase
            .from('product_codes')
            .delete()
            .not('id', 'is', null);

        if (error) {
            console.error('Supabase Delete Error:', error);
            return NextResponse.json({
                success: false,
                error: error.message,
                details: error
            }, { status: 400 });
        }

        return NextResponse.json({ success: true, message: '모든 데이터가 초기화되었습니다.' });
    } catch (error: any) {
        console.error('Reset error:', error);
        return NextResponse.json({
            success: false,
            error: error.message || (typeof error === 'string' ? error : JSON.stringify(error)) || '데이터 초기화에 실패했습니다.',
            details: error
        }, { status: 500 });
    }
}
