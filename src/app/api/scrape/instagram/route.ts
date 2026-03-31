import { NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { scrapeInstagramPosts } from '@/lib/apify/instagram';

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { competitor_id, handle, limit = 25 } = await request.json();
    if (!competitor_id || !handle) {
      return Response.json({ error: 'competitor_id and handle are required' }, { status: 400 });
    }

    // Verify ownership
    const { data: competitor } = await supabase
      .from('competitors')
      .select('*, brands!inner(user_id)')
      .eq('id', competitor_id)
      .single();

    if (!competitor || (competitor.brands as { user_id: string }).user_id !== user.id) {
      return Response.json({ error: 'Competitor not found' }, { status: 404 });
    }

    // Create scrape job
    const { data: job } = await supabase
      .from('scrape_jobs')
      .insert({
        brand_id: competitor.brand_id,
        competitor_id,
        job_type: 'scrape',
        status: 'running',
        platform: 'instagram',
      })
      .select()
      .single();

    // Scrape posts
    const posts = await scrapeInstagramPosts(handle, limit);

    let postsNew = 0;
    for (const post of posts) {
      const { error } = await supabase
        .from('posts')
        .upsert(
          {
            competitor_id,
            platform: post.platform!,
            external_id: post.external_id!,
            post_type: post.post_type,
            url: post.url,
            caption: post.caption,
            hashtags: post.hashtags,
            media_urls: post.media_urls,
            thumbnail_url: post.thumbnail_url,
            likes_count: post.likes_count,
            comments_count: post.comments_count,
            shares_count: post.shares_count,
            views_count: post.views_count,
            saves_count: post.saves_count,
            posted_at: post.posted_at,
            raw_data: post.raw_data,
          },
          { onConflict: 'competitor_id,platform,external_id' }
        );

      if (!error) postsNew++;
    }

    // Update scrape job
    if (job) {
      await supabase
        .from('scrape_jobs')
        .update({
          status: 'completed',
          posts_found: posts.length,
          posts_new: postsNew,
          completed_at: new Date().toISOString(),
        })
        .eq('id', job.id);
    }

    return Response.json({
      posts_found: posts.length,
      posts_new: postsNew,
    });
  } catch (error) {
    console.error('Instagram scrape error:', error);
    return Response.json(
      { error: 'Failed to scrape Instagram' },
      { status: 500 }
    );
  }
}
