import { NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { callClaude } from '@/lib/ai/client';
import { fillPrompt, DISCOVER_COMPETITORS_PROMPT } from '@/lib/ai/prompts';
import { INDUSTRIES } from '@/lib/utils/constants';
import type { DiscoverCompetitorsResponse, Industry } from '@/types';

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

    // Get brand details
    const { data: brand, error: brandError } = await supabase
      .from('brands')
      .select('*')
      .eq('id', brand_id)
      .eq('user_id', user.id)
      .single();

    if (brandError || !brand) {
      return Response.json({ error: 'Brand not found' }, { status: 404 });
    }

    // Call Claude to discover competitors
    const prompt = fillPrompt(DISCOVER_COMPETITORS_PROMPT, {
      brand_name: brand.name,
      industry: INDUSTRIES[brand.industry as Industry] || brand.industry,
      goals: (brand.goals || []).join(', '),
      website: brand.website || 'לא צוין',
    });

    const response = await callClaude(prompt);
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return Response.json({ error: 'Failed to parse AI response' }, { status: 500 });
    }

    const result = JSON.parse(jsonMatch[0]) as DiscoverCompetitorsResponse;

    // Save competitors to database
    const competitors = [];
    for (const comp of result.competitors) {
      const { data, error } = await supabase
        .from('competitors')
        .insert({
          brand_id,
          name: comp.name,
          website: comp.website,
          social_handles: comp.social_handles,
          strength_score: comp.strength_score,
          category: comp.category,
          discovery_method: 'ai_discovery',
          notes: comp.reasoning,
        })
        .select()
        .single();

      if (!error && data) {
        competitors.push(data);
      }
    }

    // Update brand's last_research_at
    await supabase
      .from('brands')
      .update({ last_research_at: new Date().toISOString() })
      .eq('id', brand_id);

    return Response.json({ competitors, raw: result });
  } catch (error) {
    console.error('Discover competitors error:', error);
    return Response.json(
      { error: 'Failed to discover competitors' },
      { status: 500 }
    );
  }
}
