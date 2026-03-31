import { createAdminClient } from '@/lib/supabase/admin';
import { scrapeInstagramPosts } from '@/lib/apify/instagram';
import { scrapeTikTokPosts } from '@/lib/apify/tiktok';
import { scrapeFacebookPosts } from '@/lib/apify/facebook';
import { analyzePost } from '@/lib/ai/analyze';
import { callClaude } from '@/lib/ai/client';
import { fillPrompt, DETECT_CHANGE_PROMPT } from '@/lib/ai/prompts';
import { sendAlertEmail } from '@/lib/email/resend';
import type { Post, SocialProfiles } from '@/types';

export async function GET(request: Request) {
  const authHeader = request.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const supabase = createAdminClient();

    // Get all active brands with competitors
    const { data: brands } = await supabase
      .from('brands')
      .select('id, name, industry, goals, user_id, competitors(id, name, social_handles)')
      .eq('is_active', true);

    if (!brands?.length) {
      return Response.json({ message: 'No active brands' });
    }

    const results = {
      brands_processed: 0,
      posts_scraped: 0,
      posts_analyzed: 0,
      alerts_created: 0,
    };

    for (const brand of brands) {
      const competitors = (brand.competitors || []) as {
        id: string;
        name: string;
        social_handles: SocialProfiles;
      }[];

      for (const competitor of competitors) {
        const handles = competitor.social_handles || {};

        // Scrape each platform
        const allNewPosts: Partial<Post>[] = [];

        if (handles.instagram) {
          try {
            const posts = await scrapeInstagramPosts(handles.instagram, 25);
            allNewPosts.push(...posts);
          } catch (err) {
            console.error(`Instagram scrape failed for ${competitor.name}:`, err);
          }
        }

        if (handles.tiktok) {
          try {
            const posts = await scrapeTikTokPosts(handles.tiktok, 25);
            allNewPosts.push(...posts);
          } catch (err) {
            console.error(`TikTok scrape failed for ${competitor.name}:`, err);
          }
        }

        if (handles.facebook) {
          try {
            const posts = await scrapeFacebookPosts(handles.facebook, 25);
            allNewPosts.push(...posts);
          } catch (err) {
            console.error(`Facebook scrape failed for ${competitor.name}:`, err);
          }
        }

        // Save posts
        for (const post of allNewPosts) {
          const { error } = await supabase
            .from('posts')
            .upsert(
              {
                competitor_id: competitor.id,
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

          if (!error) results.posts_scraped++;
        }

        // Analyze unanalyzed posts
        const { data: unanalyzed } = await supabase
          .from('posts')
          .select('*')
          .eq('competitor_id', competitor.id)
          .eq('is_analyzed', false)
          .limit(10);

        for (const post of unanalyzed || []) {
          try {
            const analysis = await analyzePost(post as Post);

            await supabase.from('analyses').insert({
              post_id: post.id,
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
            });

            await supabase.from('posts').update({ is_analyzed: true }).eq('id', post.id);
            results.posts_analyzed++;
          } catch (err) {
            console.error(`Analysis failed for post ${post.id}:`, err);
          }
        }

        // Detect significant changes
        try {
          const { data: existingPosts } = await supabase
            .from('posts')
            .select('platform, post_type, likes_count, comments_count')
            .eq('competitor_id', competitor.id)
            .order('posted_at', { ascending: false })
            .limit(50);

          const prompt = fillPrompt(DETECT_CHANGE_PROMPT, {
            competitor_name: competitor.name,
            existing_data_summary: JSON.stringify(existingPosts?.slice(5) || []),
            new_data: JSON.stringify(existingPosts?.slice(0, 5) || []),
          });

          const changeResponse = await callClaude(prompt);
          const jsonMatch = changeResponse.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            const change = JSON.parse(jsonMatch[0]);
            if (change.has_significant_change) {
              // Create alert
              const { data: alert } = await supabase
                .from('alerts')
                .insert({
                  brand_id: brand.id,
                  alert_type: change.alert_type,
                  priority: change.priority,
                  title: change.title,
                  description: change.description,
                  related_competitor_id: competitor.id,
                  details: change.details || {},
                })
                .select()
                .single();

              results.alerts_created++;

              // Send email
              if (alert) {
                const { data: profile } = await supabase
                  .from('profiles')
                  .select('email, notification_email, email_notifications')
                  .eq('id', brand.user_id)
                  .single();

                if (profile?.email_notifications) {
                  try {
                    await sendAlertEmail({
                      to: profile.notification_email || profile.email,
                      brandName: brand.name,
                      alertTitle: change.title,
                      alertDescription: change.description || '',
                      alertType: change.alert_type,
                      priority: change.priority,
                    });

                    await supabase
                      .from('alerts')
                      .update({ is_email_sent: true, email_sent_at: new Date().toISOString() })
                      .eq('id', alert.id);
                  } catch (emailErr) {
                    console.error('Email sending failed:', emailErr);
                  }
                }
              }
            }
          }
        } catch (err) {
          console.error(`Change detection failed for ${competitor.name}:`, err);
        }
      }

      // Update brand's last_research_at
      await supabase
        .from('brands')
        .update({ last_research_at: new Date().toISOString() })
        .eq('id', brand.id);

      results.brands_processed++;
    }

    return Response.json({ ...results, timestamp: new Date().toISOString() });
  } catch (error) {
    console.error('Full scan cron error:', error);
    return Response.json({ error: 'Full scan failed' }, { status: 500 });
  }
}
