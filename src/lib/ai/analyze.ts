import { callClaude } from './client';
import { fillPrompt, ANALYZE_POST_PROMPT } from './prompts';
import type { PostAnalysisResponse, Post } from '@/types';

export async function analyzePost(post: Post): Promise<PostAnalysisResponse> {
  const prompt = fillPrompt(ANALYZE_POST_PROMPT, {
    platform: post.platform,
    post_type: post.post_type || 'unknown',
    caption: post.caption || 'ללא טקסט',
    hashtags: post.hashtags?.join(', ') || 'ללא',
    likes: String(post.likes_count || 0),
    comments: String(post.comments_count || 0),
    shares: String(post.shares_count || 0),
    views: String(post.views_count || 0),
    media_description: 'לא זמין',
  });

  const response = await callClaude(prompt);
  const jsonMatch = response.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('Failed to parse AI response');

  return JSON.parse(jsonMatch[0]) as PostAnalysisResponse;
}
