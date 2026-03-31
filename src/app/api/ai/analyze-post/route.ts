import { NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { analyzePost } from '@/lib/ai/analyze';
import type { Post } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { post_id } = await request.json();
    if (!post_id) {
      return Response.json({ error: 'post_id is required' }, { status: 400 });
    }

    // Get the post with ownership check
    const { data: post, error: postError } = await supabase
      .from('posts')
      .select('*, competitors!inner(brand_id, brands!inner(user_id))')
      .eq('id', post_id)
      .single();

    if (postError || !post) {
      return Response.json({ error: 'Post not found' }, { status: 404 });
    }

    // Analyze with Claude
    const analysis = await analyzePost(post as Post);

    // Save analysis
    const { data: savedAnalysis, error: saveError } = await supabase
      .from('analyses')
      .insert({
        post_id,
        hook_type: analysis.hook.type,
        hook_description: analysis.hook.description,
        hook_score: analysis.hook.score,
        content_flow: analysis.content_flow.type,
        content_description: analysis.content_flow.description,
        visual_style: analysis.visual.style,
        visual_colors: analysis.visual.colors,
        text_overlays: analysis.visual.text_overlays,
        ending_type: analysis.ending.type,
        ending_description: analysis.ending.description,
        performance_score: analysis.performance.score,
        performance_reasoning: analysis.performance.reasoning,
        key_insights: analysis.key_insights,
        is_reference_worthy: analysis.is_reference_worthy,
        reference_reason: analysis.reference_reason,
        model_used: 'claude-sonnet-4',
      })
      .select()
      .single();

    if (saveError) throw saveError;

    // Mark post as analyzed
    await supabase
      .from('posts')
      .update({ is_analyzed: true })
      .eq('id', post_id);

    return Response.json({ analysis: savedAnalysis });
  } catch (error) {
    console.error('Post analysis error:', error);
    return Response.json({ error: 'Failed to analyze post' }, { status: 500 });
  }
}
