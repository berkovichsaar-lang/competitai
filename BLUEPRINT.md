# SOCIAL INTELLIGENCE PLATFORM — BLUEPRINT
# מסמך ייחוס קבוע — לקריאה לפני כל שלב פיתוח
# גרסה: 1.0 | מרץ 2026

---

## מה המוצר הזה

פלטפורמת ווב למנהלי סושיאל ומשרדי פרסום. המשתמש מזין שם מותג + מטרות פעילות, והמערכת:
1. מזהה אוטומטית 3 מתחרים חזקים (Google + Social search via Claude AI)
2. שולפת 25 פוסטים אחרונים מכל מתחרה בכל פלטפורמה (TikTok, Instagram, Facebook)
3. מנתחת כל פוסט עם AI — הוק, מהלך, ויזואל, טקסט על הוויזואל, סיום, ביצועים
4. מייצרת דף מסקנות: מה עובד, מה לא, פערי תוכן, רפרנסים, המלצות
5. סוכן AI רץ 24/7 — מעדכן כשמתחרים מעלים תוכן חדש, שולח מייל
6. הכל סגור — רק משתמשים רשומים

---

## Tech Stack

| רכיב | טכנולוגיה | גרסה/תוכנית |
|-------|-----------|-------------|
| Framework | Next.js (App Router) | 14+ |
| שפה | TypeScript | strict mode |
| עיצוב | Tailwind CSS | 3.x |
| פונט | Assistant (Google Fonts) | כל הטקסט בעברית RTL |
| בסיס נתונים | Supabase (PostgreSQL) | Free/Pro |
| אותנטיקציה | Supabase Auth | Email + Password |
| AI Engine | Claude API (Anthropic) | claude-sonnet-4 |
| שליפת דאטה | Apify REST API | Starter Plan |
| מיילים | Resend | Free tier |
| אירוח | Vercel | Hobby/Pro |
| ניהול קוד | GitHub | auto-deploy on push |

---

## Environment Variables

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
ANTHROPIC_API_KEY=
APIFY_API_TOKEN=
RESEND_API_KEY=
CRON_SECRET=
```

---

## מבנה תיקיות

```
social-intelligence/
├── app/
│   ├── layout.tsx                          # Global: RTL, font, Supabase provider
│   ├── page.tsx                            # Redirect → /dashboard or /login
│   │
│   ├── (auth)/
│   │   ├── login/page.tsx                  # כניסה
│   │   └── signup/page.tsx                 # הרשמה
│   │
│   ├── (dashboard)/
│   │   ├── layout.tsx                      # Sidebar + Header wrapper
│   │   ├── dashboard/page.tsx              # דשבורד ראשי — כל המותגים
│   │   ├── brands/
│   │   │   ├── new/page.tsx                # הוספת מותג חדש
│   │   │   └── [id]/
│   │   │       ├── page.tsx                # עמוד מותג — מתחרים + סטטוס
│   │   │       ├── competitors/
│   │   │       │   └── [cid]/page.tsx      # עמוד מתחרה בודד + פוסטים
│   │   │       └── report/page.tsx         # דף מסקנות
│   │   ├── alerts/page.tsx                 # כל ההתראות
│   │   └── settings/page.tsx               # הגדרות משתמש
│   │
│   └── api/
│       ├── research/
│       │   └── discover-competitors/route.ts   # Claude מזהה מתחרים
│       ├── scrape/
│       │   ├── instagram/route.ts              # Apify Instagram
│       │   ├── tiktok/route.ts                 # Apify TikTok
│       │   └── facebook/route.ts               # Apify Facebook
│       ├── ai/
│       │   ├── analyze-post/route.ts           # ניתוח פוסט בודד
│       │   └── generate-report/route.ts        # הפקת דוח מסקנות
│       ├── alerts/
│       │   └── send/route.ts                   # שליחת מייל התראה
│       └── cron/
│           ├── monitor/route.ts                # בדיקה קלה כל 6 שעות
│           └── full-scan/route.ts              # סריקה מלאה כל 24 שעות
│
├── components/
│   ├── ui/                    # Button, Card, Badge, Input, Select, Modal, Skeleton, Toast
│   ├── layout/                # Sidebar, Header
│   ├── dashboard/             # StatsCards, BrandCard, AlertCard
│   ├── brands/                # BrandForm, CompetitorCard, ResearchProgress
│   ├── analysis/              # PostCard, PostGrid, PerformanceChart
│   └── reports/               # ReportView, TopPerformers, ContentGaps, Recommendations
│
├── lib/
│   ├── supabase/
│   │   ├── client.ts          # Browser client (anon key)
│   │   ├── server.ts          # Server client (for API routes)
│   │   └── admin.ts           # Service role client (for cron jobs)
│   ├── apify/
│   │   ├── client.ts          # Apify REST API wrapper
│   │   ├── instagram.ts       # Instagram Actor config + parser
│   │   ├── tiktok.ts          # TikTok Actor config + parser
│   │   └── facebook.ts        # Facebook Actor config + parser
│   ├── ai/
│   │   ├── client.ts          # Anthropic SDK wrapper
│   │   ├── prompts.ts         # כל ה-prompts — ראה סעיף AI Prompts
│   │   └── analyze.ts         # לוגיקת ניתוח + parsing תשובות
│   ├── email/
│   │   └── resend.ts          # שליחת מיילים עם Resend
│   └── utils/
│       ├── constants.ts       # צבעים, קטגוריות, enums
│       └── helpers.ts         # פונקציות עזר
│
├── types/
│   └── index.ts               # כל הטיפוסים
│
├── middleware.ts               # Auth guard — מגן על /dashboard/*
├── vercel.json                 # Cron jobs config
├── BLUEPRINT.md                # המסמך הזה
└── .env.local                  # מפתחות (לא ב-git)
```

---

## Database Schema — טבלאות

### profiles
- id (UUID, PK, FK → auth.users)
- full_name, email, company_name, role
- notification_email, email_notifications (boolean)
- created_at, updated_at

### brands (מותגים/לקוחות)
- id (UUID, PK)
- user_id (FK → profiles)
- name, industry, goals (text[]), website
- social_profiles (JSONB) — {"instagram": "@xxx", "tiktok": "@xxx", "facebook": "xxx"}
- notes, is_active, last_research_at
- created_at, updated_at

### competitors (מתחרים)
- id (UUID, PK)
- brand_id (FK → brands)
- name, website
- social_handles (JSONB) — {"instagram": "@xxx", "tiktok": "@xxx", "facebook": "xxx"}
- strength_score (1-10), category (direct/indirect/aspirational)
- discovery_method, notes, is_active
- created_at, updated_at

### posts (פוסטים שנשלפו)
- id (UUID, PK)
- competitor_id (FK → competitors)
- platform (ENUM: instagram/tiktok/facebook)
- post_type (ENUM: reel/carousel/single_image/single_video/story/text_post)
- external_id, url, caption, hashtags (text[])
- media_urls (text[]), thumbnail_url
- likes_count, comments_count, shares_count, views_count, saves_count
- engagement_rate
- posted_at, scraped_at, is_analyzed
- raw_data (JSONB)
- UNIQUE(competitor_id, platform, external_id)

### analyses (ניתוחי AI)
- id (UUID, PK)
- post_id (FK → posts)
- hook_type, hook_description, hook_score (1-10)
- content_flow, content_description
- visual_style, visual_colors (text[]), text_overlays (JSONB), thumbnail_analysis
- ending_type, ending_description
- performance_score (1-10), performance_reasoning
- key_insights (JSONB), what_works, what_doesnt
- is_reference_worthy (boolean), reference_reason
- analyzed_at, model_used

### reports (דוחות מסקנות)
- id (UUID, PK)
- brand_id (FK → brands)
- report_type, title, executive_summary
- top_performers (JSONB), success_patterns (JSONB)
- worst_performers (JSONB), failure_patterns (JSONB)
- identified_trends (JSONB), content_gaps (JSONB)
- reference_posts (JSONB), recommendations (JSONB)
- period_start, period_end, posts_analyzed, competitors_included (UUID[])

### alerts (התראות)
- id (UUID, PK)
- brand_id (FK → brands)
- alert_type (ENUM: new_campaign/new_format/trend_detected/engagement_spike/content_gap/competitor_change)
- priority (ENUM: low/medium/high/urgent)
- title, description
- related_competitor_id, related_post_ids (UUID[])
- details (JSONB)
- is_read, is_dismissed, is_email_sent, email_sent_at

### scrape_jobs (מעקב סריקות)
- id (UUID, PK)
- brand_id, competitor_id
- job_type, status (ENUM: pending/running/completed/failed)
- platform, apify_run_id
- posts_found, posts_new, posts_analyzed
- error_message, started_at, completed_at

### RLS (Row Level Security)
כל הטבלאות מוגנות — משתמש רואה רק נתונים ששייכים לו דרך שרשרת: user → brand → competitor → posts → analyses.
Service role (לcron jobs) יכול לגשת לכל הנתונים.

---

## Data Flow — הזרימה המלאה

```
[משתמש מזין שם מותג + מטרות]
        ↓
[Claude AI מזהה 5 מתחרים, משתמש בוחר 3]
        ↓
[Apify שולף 25 פוסטים × 3 מתחרים × 3 פלטפורמות]
        ↓
[Claude AI מנתח כל פוסט — הוק, ויזואל, מהלך, סיום, ביצועים]
        ↓
[הכל נשמר ב-Supabase]
        ↓
[Claude AI מייצר דוח מסקנות מרוכז]
        ↓
[סוכן Cron רץ כל 6/24 שעות → בודק שינויים → שולח מייל אם יש חדש]
```

---

## AI Prompts

### Prompt 1: זיהוי מתחרים
```
אתה מומחה למחקר מתחרים בסושיאל מדיה.

קיבלת:
- שם מותג: {brand_name}
- תחום: {industry}
- מטרות: {goals}
- אתר: {website}

המשימה:
1. זהה 5 מתחרים ישירים בשוק הישראלי
2. לכל מתחרה ציין: שם, אתר, חשבונות סושיאל (Instagram, TikTok, Facebook), ציון חוזק 1-10, קטגוריה (direct/indirect/aspirational), נימוק

החזר JSON:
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

התמקד במתחרים פעילים בסושיאל עם תוכן עדכני.
```

### Prompt 2: ניתוח פוסט בודד
```
אתה מנתח תוכן סושיאל מדיה ברמה הגבוהה ביותר.

נתוני הפוסט:
- פלטפורמה: {platform}
- סוג: {post_type}
- טקסט/כיתוב: {caption}
- האשטאגים: {hashtags}
- לייקים: {likes} | תגובות: {comments} | שיתופים: {shares} | צפיות: {views}
- תיאור הוויזואל (אם זמין): {media_description}

נתח לפי:
1. הוק (Hook) — סוג (שאלה/סטייטמנט/קונפליקט/הפתעה/טרנד), תיאור, ציון 1-10
2. מהלך התוכן — סוג (story/tutorial/showcase/behind_scenes/ugc/promo), תיאור
3. ויזואל — סגנון, צבעים, טקסט על הוויזואל
4. סיום — סוג (CTA/שאלה/קליפהנגר/ללא), תיאור
5. ביצועים — ציון 1-10 + נימוק
6. תובנות מפתח — 2-3 תובנות
7. רפרנס — כן/לא + למה

החזר JSON:
{
  "hook": {"type": "...", "description": "...", "score": 8},
  "content_flow": {"type": "...", "description": "..."},
  "visual": {"style": "...", "colors": [...], "text_overlays": {"has_text": true, "headlines": [...]}},
  "ending": {"type": "...", "description": "..."},
  "performance": {"score": 8.5, "reasoning": "..."},
  "key_insights": ["...", "..."],
  "is_reference_worthy": true,
  "reference_reason": "..."
}
```

### Prompt 3: דוח מסקנות
```
אתה יועץ אסטרטגי לסושיאל מדיה.

ניתוח {post_count} פוסטים מ-{competitor_count} מתחרים של "{brand_name}" בתחום {industry}.
מטרות: {goals}
נתוני ניתוח: {all_analyses_json}

הכן דוח:
1. סיכום מנהלים — 3-4 משפטים
2. מה עובד הכי טוב — 5 פוסטים מוצלחים + למה
3. מה עובד הכי פחות — 5 פוסטים חלשים + למה
4. טרנדים מזוהים — פורמטים, נושאים, סגנונות שחוזרים
5. פערי תוכן — מה הם לא עושים ויש הזדמנות
6. רפרנסים — פוסטים ספציפיים להשראה + איך לאמץ
7. המלצות פעולה — 5-7 פעולות לפי עדיפות

הכל בעברית. החזר JSON מובנה.
```

### Prompt 4: זיהוי שינוי משמעותי (לסוכן)
```
אתה סוכן מוניטורינג של סושיאל מדיה.

נתונים קיימים של מתחרה {competitor_name}:
{existing_data_summary}

נתונים חדשים שנשלפו:
{new_data}

בדוק אם יש שינוי משמעותי:
1. קמפיין חדש — 5+ פוסטים עם מסר/סגנון אחיד חדש
2. פורמט חדש — סוג תוכן שלא הופיע קודם
3. קפיצה באנגייג'מנט — פוסט עם ביצועים חריגים
4. טרנד — השתתפות בטרנד שעולה

אם יש שינוי: {"has_significant_change": true, "alert_type": "...", "priority": "...", "title": "...", "description": "...", "details": {...}}
אם אין: {"has_significant_change": false}
```

---

## Apify Actors

### Instagram
- Actor: `apify/instagram-scraper`
- Input: directUrls, resultsType: "posts", resultsLimit: 25
- Output: caption, likesCount, commentsCount, timestamp, url, images, type

### TikTok
- Actor: `clockworks/tiktok-scraper`
- Input: profiles: ["username"], resultsPerPage: 25
- Output: text, diggCount, commentCount, shareCount, playCount, createTime, video.cover

### Facebook
- Actor: `apify/facebook-posts-scraper`
- Input: startUrls (page URL), resultsLimit: 25
- Output: text, likes, comments, shares, timestamp, type, images

### חשוב:
- Actors נשברים מדי פעם כשפלטפורמות מעדכנות — אם לא עובד, חפש חלופה ב-Apify Store
- כל שליפה שומרת raw_data ב-JSONB כגיבוי

---

## Cron Jobs — סוכן מוניטורינג

```json
{
  "crons": [
    {"path": "/api/cron/monitor", "schedule": "0 */6 * * *"},
    {"path": "/api/cron/full-scan", "schedule": "0 3 * * *"}
  ]
}
```

### monitor (כל 6 שעות):
1. אמת CRON_SECRET → לכל מותג → לכל מתחרה → שלוף 5 פוסטים אחרונים
2. השווה ל-DB → סמן אם יש חדשים

### full-scan (כל 24 שעות):
1. שלוף 25 פוסטים × כל מתחרה × כל פלטפורמה
2. נתח חדשים עם Claude → הפעל prompt 4 → צור alerts → שלח מייל

---

## עיצוב

### צבעים:
- Primary: #E94560 | Sidebar: #1A1A2E | BG: #FAFAFA | Card: #FFFFFF
- Border: #E8E8E8 | Text: #1A1A2E | Text secondary: #6B7280
- Green: #10B981 | Orange: #F59E0B | Blue: #3B82F6

### כללים:
- פונט Assistant, עברית, RTL תמיד
- סיידבר ימין 240px כהה | כרטיסים לבנים עם hover shadow
- Badges: ירוק=מעודכן, כתום=ממתין, אדום=דורש תשומת לב
- Metrics: 4 בשורה, BG #F3F4F6 | Border radius: 12px cards, 8px buttons
- Skeleton loading בכל מקום | Mobile responsive

---

## שלבי פיתוח — Phase 1 MVP

1. Setup: Next.js + Tailwind + Supabase + .env
2. Auth: login + signup + middleware
3. Layout: sidebar + header + RTL
4. Dashboard: stats cards + brand list
5. Brand form: הוספת מותג חדש
6. Competitor discovery: Claude API route
7. Instagram scraping: Apify API route (פלטפורמה ראשונה)
8. Post analysis: Claude API route
9. Report page: דף מסקנות
10. Alerts: רשימת התראות
11. Git + GitHub + Vercel deploy

---

## כללים קריטיים

1. לפני כל שלב גדול — git commit
2. TypeScript strict — אין any
3. Error handling — try/catch + loading + error states
4. RLS — לעולם לא לעקוף
5. API keys — רק ב-.env.local
6. כל שלב — בדיקה לפני המשך
7. Mobile responsive
8. הכל בעברית RTL
