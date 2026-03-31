export const DISCOVER_COMPETITORS_PROMPT = `אתה מומחה למחקר מתחרים בסושיאל מדיה.

קיבלת:
- שם מותג: {brand_name}
- תחום: {industry}
- מטרות: {goals}
- אתר: {website}

המשימה:
1. זהה 5 מתחרים ישירים בשוק הישראלי (או הרלוונטי)
2. לכל מתחרה ציין: שם, אתר, חשבונות סושיאל (Instagram, TikTok, Facebook), ציון חוזק 1-10, קטגוריה (direct/indirect/aspirational), נימוק

החזר JSON בלבד ובפורמט הבא (ללא טקסט נוסף):
{
  "competitors": [
    {
      "name": "...",
      "website": "...",
      "social_handles": {"instagram": "...", "tiktok": "...", "facebook": "..."},
      "strength_score": 8.5,
      "category": "direct",
      "reasoning": "..."
    }
  ]
}

התמקד במתחרים פעילים בסושיאל עם תוכן עדכני.`;

export const ANALYZE_POST_PROMPT = `אתה מנתח תוכן סושיאל מדיה ברמה הגבוהה ביותר.

נתוני הפוסט:
- פלטפורמה: {platform}
- סוג: {post_type}
- טקסט/כיתוב: {caption}
- האשטאגים: {hashtags}
- לייקים: {likes} | תגובות: {comments} | שיתופים: {shares} | צפיות: {views}
- תיאור הוויזואל (אם זמין): {media_description}

נתח לפי:
1. הוק (Hook) — סוג (question/statement/conflict/surprise/trend), תיאור, ציון 1-10
2. מהלך התוכן — סוג (story/tutorial/showcase/behind_scenes/ugc/promo), תיאור
3. ויזואל — סגנון, צבעים, טקסט על הוויזואל
4. סיום — סוג (cta/question/cliffhanger/none), תיאור
5. ביצועים — ציון 1-10 + נימוק
6. תובנות מפתח — 2-3 תובנות
7. רפרנס — כן/לא + למה

החזר JSON בלבד ובפורמט הבא (ללא טקסט נוסף):
{
  "hook": {"type": "...", "description": "...", "score": 8},
  "content_flow": {"type": "...", "description": "..."},
  "visual": {"style": "...", "colors": ["..."], "text_overlays": {"has_text": true, "headlines": ["..."]}},
  "ending": {"type": "...", "description": "..."},
  "performance": {"score": 8.5, "reasoning": "..."},
  "key_insights": ["...", "..."],
  "is_reference_worthy": true,
  "reference_reason": "..."
}`;

export const GENERATE_REPORT_PROMPT = `אתה יועץ אסטרטגי לסושיאל מדיה.

ניתוח {post_count} פוסטים מ-{competitor_count} מתחרים של "{brand_name}" בתחום {industry}.
מטרות: {goals}
נתוני ניתוח: {all_analyses_json}

הכן דוח מקיף:
1. סיכום מנהלים — 3-4 משפטים
2. מה עובד הכי טוב — 5 פוסטים מוצלחים + למה
3. מה עובד הכי פחות — 5 פוסטים חלשים + למה
4. טרנדים מזוהים — פורמטים, נושאים, סגנונות שחוזרים
5. פערי תוכן — מה הם לא עושים ויש הזדמנות
6. רפרנסים — פוסטים ספציפיים להשראה + איך לאמץ
7. המלצות פעולה — 5-7 פעולות לפי עדיפות

הכל בעברית. החזר JSON בלבד (ללא טקסט נוסף):
{
  "executive_summary": "...",
  "top_performers": [{"post_id": "...", "competitor_name": "...", "platform": "...", "score": 9, "reason": "..."}],
  "success_patterns": [{"pattern": "...", "frequency": 5, "examples": ["..."]}],
  "worst_performers": [{"post_id": "...", "competitor_name": "...", "platform": "...", "score": 3, "reason": "..."}],
  "failure_patterns": [{"pattern": "...", "frequency": 3, "examples": ["..."]}],
  "identified_trends": [{"trend": "...", "description": "...", "platforms": ["instagram"]}],
  "content_gaps": [{"gap": "...", "opportunity": "...", "priority": "high"}],
  "reference_posts": [{"post_id": "...", "competitor_name": "...", "platform": "...", "reason": "...", "how_to_adapt": "..."}],
  "recommendations": [{"action": "...", "description": "...", "priority": 1, "effort": "low", "expected_impact": "high"}]
}`;

export const DETECT_CHANGE_PROMPT = `אתה סוכן מוניטורינג של סושיאל מדיה.

נתונים קיימים של מתחרה {competitor_name}:
{existing_data_summary}

נתונים חדשים שנשלפו:
{new_data}

בדוק אם יש שינוי משמעותי:
1. קמפיין חדש — 5+ פוסטים עם מסר/סגנון אחיד חדש
2. פורמט חדש — סוג תוכן שלא הופיע קודם
3. קפיצה באנגייג'מנט — פוסט עם ביצועים חריגים
4. טרנד — השתתפות בטרנד שעולה

החזר JSON בלבד:
אם יש שינוי: {"has_significant_change": true, "alert_type": "new_campaign|new_format|engagement_spike|trend_detected", "priority": "low|medium|high|urgent", "title": "...", "description": "...", "details": {}}
אם אין: {"has_significant_change": false}`;

export function fillPrompt(template: string, vars: Record<string, string>): string {
  let result = template;
  for (const [key, value] of Object.entries(vars)) {
    result = result.replace(new RegExp(`\\{${key}\\}`, 'g'), value);
  }
  return result;
}
