import { NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { callClaude } from '@/lib/ai/client';
import { fillPrompt, GENERATE_REPORT_PROMPT } from '@/lib/ai/prompts';
import { INDUSTRIES } from '@/lib/utils/constants';
import type { Industry } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { brand_id } = await request.json();
    if (!brand_id) {
      return Response.json({ error: 'brand_id is required' }, { status: 400 });
    }

    // Get brand
    const { data: brand } = await supabase
      .from('brands')
      .select('*')
      .eq('id', brand_id)
      .eq('user_id', user.id)
      .single();

    if (!brand) {
      return Response.json({ error: 'Brand not found' }, { status: 404 });
    }

    // Get competitors
    const { data: competitors } = await supabase
      .from('competitors')
      .select('id, name')
      .eq('brand_id', brand_id)
      .eq('is_active', true);

    if (!competitors?.length) {
      return Response.json({ error: 'No competitors found' }, { status: 400 });
    }

    const competitorIds = competitors.map((c) => c.id);

    // Get all analyzed posts with their analyses
    const { data: posts } = await supabase
      .from('posts')
      .select('*, analyses(*)')
      .in('competitor_id', competitorIds)
      .eq('is_analyzed', true)
      .order('posted_at', { ascending: false });

    if (!posts?.length) {
      return Response.json({ error: 'No analyzed posts found' }, { status: 400 });
    }

    // Build summary for Claude
    const analysesData = posts.map((post) => ({
      post_id: post.id,
      competitor_name: competitors.find((c) => c.id === post.competitor_id)?.name,
      platform: post.platform,
      caption: post.caption?.slice(0, 200),
      likes: post.likes_count,
      comments: post.comments_count,
      views: post.views_count,
      analysis: post.analyses?.[0] || null,
    }));

    const prompt = fillPrompt(GENERATE_REPORT_PROMPT, {
      post_count: String(posts.length),
      competitor_count: String(competitors.length),
      brand_name: brand.name,
      industry: INDUSTRIES[brand.industry as Industry] || brand.industry,
      goals: (brand.goals || []).join(', '),
      all_analyses_json: JSON.stringify(analysesData, null, 2),
    });

    const response = await callClaude(prompt);
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return Response.json({ error: 'Failed to parse report' }, { status: 500 });
    }

    const reportData = JSON.parse(jsonMatch[0]);

    // Save report
    const { data: report, error: saveError } = await supabase
      .from('reports')
      .insert({
        brand_id,
        report_type: 'full',
        title: `דוח מסקנות — ${brand.name}`,
        executive_summary: reportData.executive_summary,
        top_performers: reportData.top_performers || [],
        success_patterns: reportData.success_patterns || [],
        worst_performers: reportData.worst_performers || [],
        failure_patterns: reportData.failure_patterns || [],
        identified_trends: reportData.identified_trends || [],
        content_gaps: reportData.content_gaps || [],
        reference_posts: reportData.reference_posts || [],
        recommendations: reportData.recommendations || [],
        posts_analyzed: posts.length,
        competitors_included: competitorIds,
      })
      .select()
      .single();

    if (saveError) throw saveError;

    return Response.json({ report });
  } catch (error) {
    console.error('Report generation error:', error);
    return Response.json({ error: 'Failed to generate report' }, { status: 500 });
  }
}
