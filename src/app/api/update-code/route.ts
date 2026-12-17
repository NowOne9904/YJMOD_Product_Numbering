import { NextResponse } from 'next/server';
import { supabase } from '@/utils/supabase';

// 기존 코드에 연결된 자사몰 URL만 바꾼다 (코드 자체는 바꾸지 않음).
export async function POST(req: Request) {
    try {
        const { id, product_url } = await req.json();
        if (!id || typeof product_url !== 'string') {
            return NextResponse.json({ success: false, error: '수정할 아이디와 URL이 필요합니다.' }, { status: 400 });
        }
        const { error } = await supabase.from('product_codes').update({ product_url }).eq('id', id);
        if (error) return NextResponse.json({ success: false, error: '수정에 실패했습니다.' }, { status: 500 });
        return NextResponse.json({ success: true });
    } catch {
        return NextResponse.json({ success: false, error: '서버 내부 오류가 발생했습니다.' }, { status: 500 });
    }
}
