import { createAdminClient } from '@/lib/supabase/admin';

export async function GET(request: Request) {
  // Verify cron secret
  const authHeader = request.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const supabase = createAdminClient();

    // Get all active brands with their competitors
    const { data: brands } = await supabase
      .from('brands')
      .select('id, name, competitors(id, name, social_handles)')
      .eq('is_active', true);

    if (!brands?.length) {
      return Response.json({ message: 'No active brands' });
    }

    let totalChecked = 0;
    let newPostsFound = 0;

    for (const brand of brands) {
      const competitors = (brand.competitors || []) as {
        id: string;
        name: string;
        social_handles: Record<string, string>;
      }[];

      for (const competitor of competitors) {
        // Check Instagram (quick check — only 5 latest)
        if (competitor.social_handles?.instagram) {
          try {
            const { count } = await supabase
              .from('posts')
              .select('*', { count: 'exact', head: true })
              .eq('competitor_id', competitor.id)
              .eq('platform', 'instagram');

            totalChecked++;
            // In a real implementation, we'd compare with latest scrape
            // For now, just log
            if (count !== null) {
              newPostsFound += 0; // placeholder
            }
          } catch (err) {
            console.error(`Monitor error for ${competitor.name}:`, err);
          }
        }
      }
    }

    return Response.json({
      checked: totalChecked,
      new_posts: newPostsFound,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Monitor cron error:', error);
    return Response.json({ error: 'Monitor failed' }, { status: 500 });
  }
}
