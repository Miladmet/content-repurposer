import type { ContentPiece, RepurposingJob, PlatformConfig, UserSettings } from '../types';

export const PLATFORM_CONFIGS: Record<string, PlatformConfig> = {
  twitter: {
    name: "Twitter / X",
    max_length: 280,
    style: "punchy, opinionated, thread-friendly. Use hooks. Numbered lists work well. Keep it casual but authoritative.",
    hashtag_style: "1-2 relevant hashtags at the very end",
    cta: "Ask a question to invite replies or link to the main source",
    format: "single tweet or 5-tweet thread",
    color: "#1DA1F2",
  },
  linkedin: {
    name: "LinkedIn",
    max_length: 3000,
    style: "professional, story-driven, first-person narrative. Lead with a strong personal insight or counter-intuitive lesson. Break lines often for readability.",
    hashtag_style: "3-5 industry-specific hashtags at the bottom",
    cta: "Ask for comments on a lesson or invite opinions",
    format: "rich text post or multi-slide carousel outline",
    color: "#0A66C2",
  },
  tiktok: {
    name: "TikTok",
    max_length: 2200,
    style: "casual, energetic, highly visual. Start with a hook in the first 3 seconds. Include video shot details in brackets like [VISUAL: Show screen].",
    hashtag_style: "3-5 trending/niche hashtags",
    cta: "Follow for more / Comment if you agree / Link in bio",
    format: "video script with [VISUAL] and [AUDIO] cues",
    color: "#FE2C55",
  },
  instagram: {
    name: "Instagram",
    max_length: 2200,
    style: "aspirational, visual-centric, emoji-rich. Break text into skimmable paragraphs. Design outline for a multi-slide carousel.",
    hashtag_style: "up to 30 niche hashtags spaced out at the bottom",
    cta: "Save this post / Tag a friend who needs this",
    format: "caption + slide-by-slide image guide",
    color: "#E1306C",
  },
  youtube_shorts: {
    name: "YouTube Shorts",
    max_length: 100,
    style: "Title only. Extremely engaging, curiosity-inducing, using numbers or brackets. Description has 3 hashtags. Script is fast-paced.",
    hashtag_style: "3 hashtags in the short description",
    cta: "implied by title (Subscribe / watch pinned video)",
    format: "high-CTR title + description + rapid-fire hook script",
    color: "#FF0000",
  },
  newsletter: {
    name: "Newsletter",
    max_length: 5000,
    style: "personal, valuable, highly skimmable. Use bold subheadings, short paragraphs, and bullet points. Read like a warm, exclusive email.",
    hashtag_style: "no hashtags",
    cta: "Forward to a colleague / Reply directly with your thoughts",
    format: "email-ready markdown with Subject Line",
    color: "#10B981",
  },
};

// ============ CONTENT ANALYZER (TypeScript Implementation) ============

export class ContentAnalyzer {
  private text: string;
  private sentences: string[];

  constructor(text: string) {
    this.text = text;
    this.sentences = this.splitSentences();
  }

  private splitSentences(): string[] {
    // Split sentences heuristically
    const sentences = this.text.split(/(?<=[.!?])\s+/);
    return sentences
      .map(s => s.trim())
      .filter(s => s.length > 10);
  }

  public extractKeyPoints(n: number = 5): string[] {
    const scored: { score: number; text: string }[] = [];

    for (const sent of this.sentences) {
      let score = 0;
      // Numbers are usually statistics or steps
      if (/\d+/.test(sent)) score += 2;
      // Quotes show social proof or punchy phrasing
      if (sent.includes('"') || sent.includes("'")) score += 1;
      // Keywords that flag strong insights
      const keywords = ['key', 'important', 'must', 'never', 'always', 'secret', 'mistake', 'lesson', 'discovered', 'learned', 'truth', 'fail', 'success'];
      if (keywords.some(w => sent.toLowerCase().includes(w))) {
        score += 3;
      }
      // Sentence length optimization (Goldilocks length for social quotes: 80 - 250 chars)
      if (sent.length >= 80 && sent.length <= 250) {
        score += 2;
      }
      scored.push({ score, text: sent });
    }

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, n).map(item => item.text);
  }

  public extractHook(): string {
    if (this.sentences.length === 0) return "This will change how you think.";
    
    // Look at first few sentences, pick the one with most numbers or punctuation triggers
    const candidates = this.sentences.slice(0, Math.min(3, this.sentences.length));
    let best = candidates[0];
    let bestScore = 0;

    for (const sent of candidates) {
      let score = 0;
      if (/[?!]/.test(sent)) score += 2;
      if (/\d+/.test(sent)) score += 2;
      if (sent.length < 150) score += 1; // Shorter is punchier for hooks
      if (score > bestScore) {
        bestScore = score;
        best = sent;
      }
    }
    return best;
  }

  public extractCta(): string {
    const ctaPatterns = [
      /(?:follow|subscribe|sign up|join|download|click|visit|check out|learn more)[^.]*/i,
      /(?:let me know|comment below|share your|what do you think|drop a|agree or disagree)[^.]*/i,
    ];

    for (const pattern of ctaPatterns) {
      const match = this.text.match(pattern);
      if (match) {
        return match[0].trim();
      }
    }
    return "";
  }

  public getStats() {
    const words = this.text.trim().split(/\s+/).filter(w => w.length > 0).length;
    const readingTime = Math.max(1, Math.round(words / 200)); // 200 wpm average
    return {
      word_count: words,
      sentence_count: this.sentences.length,
      reading_time_min: readingTime,
      has_numbers: /\d+/.test(this.text),
    };
  }
}

// ============ AI AND TEMPLATE GENERATOR ============

export class AIContentGenerator {
  private settings: UserSettings;

  constructor(settings: UserSettings) {
    this.settings = settings;
  }

  public async transcribeAudio(file: File): Promise<string> {
    if (!this.settings.openaiApiKey) {
      // Mock transcription fallback:
      await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate delay
      return `Welcome to the show. Today, we're talking about the biggest mistake that entrepreneurs make, and it's something I see constantly in early-stage startups. Founders lock themselves in a room for six months, spend fifteen thousand dollars of their savings building a feature-rich product, and then launch to absolute silence. They forgot the golden rule: sell before you write a single line of code. If you can't get ten people to pay you before it exists, you don't have a business. You have a very expensive hobby. Save yourself months of effort and validate first.`;
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("model", "whisper-1");

    const response = await fetch("https://api.openai.com/v1/audio/transcriptions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${this.settings.openaiApiKey}`
      },
      body: formData
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error?.message || `HTTP ${response.status}`);
    }

    const data = await response.json();
    return data.text || "";
  }

  private async callOpenAI(prompt: string, maxTokens: number = 800): Promise<string> {
    const model = this.settings.selectedModel.startsWith("gpt") ? this.settings.selectedModel : "gpt-4o-mini";
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${this.settings.openaiApiKey}`
      },
      body: JSON.stringify({
        model: model,
        messages: [
          { role: "system", content: "You are an expert social media copywriter. You write highly engaging, platform-native posts based on provided content. You return ONLY the final repurposed post content, with no introductory or concluding chat filler." },
          { role: "user", content: prompt }
        ],
        max_tokens: maxTokens,
        temperature: 0.8,
      })
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error?.message || `HTTP ${response.status}`);
    }

    const data = await response.json();
    return data.choices[0].message.content.trim();
  }

  private async callGemini(prompt: string, maxTokens: number = 800): Promise<string> {
    const model = this.settings.selectedModel.includes("gemini") ? this.settings.selectedModel : "gemini-1.5-flash";
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${this.settings.geminiApiKey}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: `You are an expert social media copywriter. Create a highly engaging, platform-native post. Do not include any chat filler or conversational prefixes, only return the post text itself.\n\n${prompt}`
              }
            ]
          }
        ],
        generationConfig: {
          maxOutputTokens: maxTokens,
          temperature: 0.8,
        }
      })
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err[0]?.error?.message || `HTTP ${response.status}`);
    }

    const data = await response.json();
    const content = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!content) {
      throw new Error("Invalid response structure from Gemini API");
    }
    return content.trim();
  }

  private async callAI(prompt: string, maxTokens: number = 800): Promise<string> {
    if (this.settings.openaiApiKey) {
      return this.callOpenAI(prompt, maxTokens);
    } else if (this.settings.geminiApiKey) {
      return this.callGemini(prompt, maxTokens);
    } else {
      throw new Error("No API keys provided");
    }
  }

  private templateGenerate(platform: string, _title: string, analyzer: ContentAnalyzer): string {
    const keyPoints = analyzer.extractKeyPoints(4);
    const hook = analyzer.extractHook();
    const cta = this.settings.defaultCta || analyzer.extractCta() || "What do you think? Let me know below!";
    const hashtags = this.settings.defaultHashtags || "#growth #marketing #business";

    const p1 = keyPoints[0] || "The best entrepreneurs sell before they write a single line of code.";
    const p2 = keyPoints[1] || "Building the perfect product in isolation is a recipe for failure.";
    const p3 = keyPoints[2] || "Validate your ideas with real clients, landing pages, and early transactions.";

    switch (platform) {
      case "twitter":
        return `🔥 Hot Take: ${hook.replace(/[.!]$/, '')} is the biggest trap in business.

Here is why:
1. ${p1}
2. ${p2}
3. ${p3}

Consistency beats perfectionism every day. 

${cta} 👇
${hashtags.split(' ').slice(0, 2).join(' ')}`;

      case "linkedin":
        return `I spent 6 months and thousands of dollars building a product nobody wanted. 

Here is what I learned the hard way:
"${hook}"

Most founders build first and talk to customers last. It should be the exact opposite. 

Key insights:
• ${p1}
• ${p2}
• ${p3}

If you want to save yourself months of wasted effort, start with validation. Set up a simple landing page, write a clear offer, and see if people are willing to open their wallets. 

${cta}

#entrepreneurship #startups #validation #growth`;

      case "tiktok":
        return `[HOOK: Point camera at face, energetic tone]
"If you are building a business, STOP what you are doing right now. This mistake costs founders thousands..."

[VISUAL: Zoom in slightly, show text on screen: 'Build vs Sell']
"The truth is: ${hook}"

[VISUAL: Green screen showing a simple landing page]
"Instead of writing code or buying inventory, do this instead:"
1️⃣ Set up a single landing page
2️⃣ Add a checkout button
3️⃣ Run traffic to it

[AUDIO: Energetic beat]
"If 10 people pay before it exists, you have a business. If zero pay, you just saved 6 months of your life."

[CTA: Point down to follow button]
${cta}! ${hashtags}`;

      case "instagram":
        return `Swipe to see why you should SELL before you BUILD! ➡️

Many entrepreneurs waste months constructing a "perfect" product in a cave, only to launch to absolute crickets. 🤫

Here is the blueprint for real validation:
1️⃣ Define the core problem clearly.
2️⃣ Offer a simple, draft version of the solution.
3️⃣ Get real financial commitment upfront.

Remember: ${p1}

Save this post to keep your startup lean and focused! 📌

${cta}
.
.
.
${hashtags}`;

      case "youtube_shorts":
        return `Title: Why You Should Sell Before You Build! 🛑

Description:
The biggest mistake founders make, and how to avoid it.
${hashtags.split(' ').slice(0, 3).join(' ')}

[SCRIPT]
"The biggest mistake I see new founders make?
Trying to build the perfect product before talking to a single customer.
Listen: ${hook}
If you can't get 10 people to pay for it before it exists, writing code won't save you.
Focus on solving one painful problem first.
Subscribe for more lean startup hacks!"`;

      case "newsletter":
        return `Subject: How to save 6 months of wasted startup effort...

Hey Reader,

Hope you're having a productive week. 

Today, let's talk about the silent killer of early-stage startups: building in a vacuum.

I see this constantly. An aspiring founder gets a brilliant idea, locks themselves in a room for six months, spends thousands, and launches to zero customers.

Why does this happen? Because they forgot the golden rule:
**"${hook}"**

Here are the three core principles of validation you need to remember:

### 1. The Market Doesn't Care About Your Vision
They care about their own problems. If you aren't solving a painful problem for a specific person, you don't have a product.

### 2. Financial Commitment is the Only Real Data
Landing page signups are nice, but stripe transactions are real validation.
> *"${p1}"*

### 3. Move Fast and Stay Lean
If zero people are willing to pre-pay, you just saved yourself 6 months of development. Pivot, adapt, and retry.

${cta}

Best,
[Your Name]`;

      default:
        return `${hook}\n\n${p1}\n\n${cta}`;
    }
  }

  public async generateForPlatform(
    platform: string,
    analyzer: ContentAnalyzer,
    sourceTitle: string
  ): Promise<ContentPiece[]> {
    const config = PLATFORM_CONFIGS[platform] || PLATFORM_CONFIGS.twitter;
    const keyPoints = analyzer.extractKeyPoints(5);
    const hook = analyzer.extractHook();
    const originalCta = analyzer.extractCta();
    const ctaText = this.settings.defaultCta || originalCta || config.cta;
    const defaultHash = this.settings.defaultHashtags || "#content #growth";

    const pieces: ContentPiece[] = [];
    const hasKeys = this.settings.openaiApiKey || this.settings.geminiApiKey;

    // 1. Generate Main Post
    let mainContent = "";
    if (hasKeys) {
      const prompt = `Platform: ${platform}
Style: ${config.style}
Max length: ${config.max_length} characters
Source title: ${sourceTitle}
Key points to cover:
${keyPoints.map((p, idx) => `${idx + 1}. ${p}`).join('\n')}
Original hook: ${hook}
CTA style: ${ctaText}
Hashtag style: ${config.hashtag_style}

Create a ${config.format} that repurposes this content for ${platform}. 
Make it native to the platform. Do not just summarize; rewrite for this target audience.
Return ONLY the formatted post content. Do not add any greeting, introductions, markdown code block backticks (like \`\`\`), or extra text outside the post.`;

      try {
        mainContent = await this.callAI(prompt, 800);
      } catch (err) {
        console.error(`AI generation failed for ${platform}, falling back to template`, err);
        mainContent = this.templateGenerate(platform, sourceTitle, analyzer);
      }
    } else {
      // Mock generation delay simulation could be handled on UI, here we just return template immediately
      mainContent = this.templateGenerate(platform, sourceTitle, analyzer);
    }

    pieces.push({
      platform,
      format_type: "post",
      content: mainContent,
      hook: hook,
      cta: ctaText,
      hashtags: defaultHash,
      estimated_engagement: ['twitter', 'tiktok', 'linkedin'].includes(platform) ? 'high' : 'medium'
    });

    // 2. Generate platform-specific extras
    if (platform === "twitter" && keyPoints.length >= 3) {
      let threadContent = "";
      if (hasKeys) {
        const threadPrompt = `Create a Twitter thread (5-7 tweets) based on these key points:
${keyPoints.map((p, i) => `${i + 1}. ${p}`).join('\n')}

Rules:
- Tweet 1 is a hook (no numbers, pure curiosity) that stops the scroll.
- Each tweet must be under 280 characters.
- Number the tweets (e.g. 1/, 2/ or 1/5, 2/5).
- Last tweet has the CTA: "${ctaText}".
- Use "🧵" emoji in the first tweet.
- Return ONLY the tweets, separated by double line breaks. No other text.`;
        try {
          threadContent = await this.callAI(threadPrompt, 1200);
        } catch {
          // Fallback thread template
          threadContent = `1/ The biggest trap in entrepreneurship is building a perfect product in a cave. 🧵\n\nHere is how to avoid it and save 6 months of your life...\n\n2/ Rule #1: Validate first. ${keyPoints[0] || 'Sell your product before you build it.'}\n\n3/ Rule #2: Financial commitment is the only real metric. A landing page with a purchase button tells the truth.\n\n4/ Rule #3: The market does not care about your vision; it cares about its own problems. Solve one painful problem.\n\n5/ Stop coding and start talking to users. ${ctaText}`;
        }
      } else {
        threadContent = `1/ The biggest trap in entrepreneurship is building a perfect product in a cave. 🧵\n\nHere is how to avoid it and save 6 months of your life...\n\n2/ Rule #1: Validate first. ${keyPoints[0] || 'Sell your product before you build it.'}\n\n3/ Rule #2: Financial commitment is the only real metric. A landing page with a purchase button tells the truth.\n\n4/ Rule #3: The market does not care about your vision; it cares about its own problems. Solve one painful problem.\n\n5/ Stop coding and start talking to users. ${ctaText}`;
      }

      pieces.push({
        platform,
        format_type: "thread",
        content: threadContent,
        hook: hook,
        cta: ctaText,
        hashtags: "#thread #entrepreneur",
        estimated_engagement: "high"
      });
    }

    if (platform === "linkedin") {
      let carouselContent = "";
      if (hasKeys) {
        const carouselPrompt = `Create a LinkedIn carousel outline (5-7 slides) based on these points:
${keyPoints.slice(0, 5).join('\n')}

Format each slide exactly as:
SLIDE [N]: [Slide Headline]
- Bullet Point 1
- Bullet Point 2
[Design Note: visual description of slide]

Make it highly skimmable. One core idea per slide. Last slide should have the CTA: "${ctaText}".
Return ONLY the carousel outline.`;
        try {
          carouselContent = await this.callAI(carouselPrompt, 1000);
        } catch {
          carouselContent = `SLIDE 1: Why Most Startups Fail Early 🛑\n- Founders build products in isolation\n- They launch to absolute silence\n[Design Note: Dark blue background with red stop emoji]\n\nSLIDE 2: The Golden Rule of Validation 🔑\n- Sell before you write a single line of code\n- Let customers prove they want it\n[Design Note: Contrast graphic showing 'Build' vs 'Validate']\n\nSLIDE 3: How to Validate in 24 Hours ⏱️\n- Create a simple landing page with Stripe\n- Run targeted traffic to it\n[Design Note: Flowchart diagram showing the setup]\n\nSLIDE 4: The Validation Checklist ✅\n- If 10 people pay, you have a business\n- If zero pay, you just saved 6 months of dev\n[Design Note: Icon grid with checklist checkboxes]\n\nSLIDE 5: What is Your Next Move? 👇\n- Stop over-engineering\n- Start validating today\n- ${ctaText}\n[Design Note: Large call-to-action text with arrow pointing down]`;
        }
      } else {
        carouselContent = `SLIDE 1: Why Most Startups Fail Early 🛑\n- Founders build products in isolation\n- They launch to absolute silence\n[Design Note: Dark blue background with red stop emoji]\n\nSLIDE 2: The Golden Rule of Validation 🔑\n- Sell before you write a single line of code\n- Let customers prove they want it\n[Design Note: Contrast graphic showing 'Build' vs 'Validate']\n\nSLIDE 3: How to Validate in 24 Hours ⏱️\n- Create a simple landing page with Stripe\n- Run targeted traffic to it\n[Design Note: Flowchart diagram showing the setup]\n\nSLIDE 4: The Validation Checklist ✅\n- If 10 people pay, you have a business\n- If zero pay, you just saved 6 months of dev\n[Design Note: Icon grid with checklist checkboxes]\n\nSLIDE 5: What is Your Next Move? 👇\n- Stop over-engineering\n- Start validating today\n- ${ctaText}\n[Design Note: Large call-to-action text with arrow pointing down]`;
      }

      pieces.push({
        platform,
        format_type: "carousel",
        content: carouselContent,
        hook: hook,
        cta: "Save this post for later",
        hashtags: "#linkedin #carousel #startups",
        estimated_engagement: "high"
      });
    }

    if (platform === "tiktok") {
      // Create 3 hooks
      for (let i = 0; i < 3; i++) {
        const hookStyles = ['shocking fact', 'direct address', 'story opener'];
        const hookStyleName = hookStyles[i];
        let hookVariant = "";
        if (hasKeys) {
          const hookPrompt = `Create a short, viral TikTok hook (first 3 seconds) for the topic: "${sourceTitle}".
Style: ${hookStyleName}
Max 15 words. Must be scroll-stopping. Return ONLY the hook text, no quotes, no extra chat.`;
          try {
            hookVariant = await this.callAI(hookPrompt, 100);
          } catch {
            hookVariant = i === 0 
              ? "90% of SaaS products fail because of this one mistake." 
              : i === 1 
              ? "Stop writing code for your startup. Seriously, do this instead." 
              : "I wasted $15,000 and 6 months building something nobody wanted.";
          }
        } else {
          hookVariant = i === 0 
            ? "90% of SaaS products fail because of this one mistake." 
            : i === 1 
            ? "Stop writing code for your startup. Seriously, do this instead." 
            : "I wasted $15,000 and 6 months building something nobody wanted.";
        }

        pieces.push({
          platform,
          format_type: `hook_variant_${i + 1}`,
          content: hookVariant,
          hook: hookVariant,
          cta: ctaText,
          hashtags: "#fyp #startup #businesshacks",
          estimated_engagement: "high"
        });
      }
    }

    return pieces;
  }
}

// ============ OUTPUT FORMATTERS ============

export class OutputFormatter {
  public static toMarkdown(job: RepurposingJob): string {
    const lines = [
      `# Content Repurposing: ${job.source_title}`,
      `**Generated:** ${new Date(job.created_at).toLocaleString()}`,
      `**Platforms:** ${Array.from(new Set(job.pieces.map(p => p.platform))).join(', ').toUpperCase()}`,
      `**Total pieces:** ${job.pieces.length}`,
      "",
      "---",
      "",
    ];

    let currentPlatform = "";
    for (const piece of job.pieces) {
      if (piece.platform !== currentPlatform) {
        currentPlatform = piece.platform;
        lines.push(`## ${currentPlatform.toUpperCase()}`, "");
      }

      lines.push(
        `### ${piece.format_type.replace(/_/g, ' ').toUpperCase()}`,
        `* **Hook:** _${piece.hook}_`,
        `* **Engagement Potential:** \`${piece.estimated_engagement.toUpperCase()}\``,
        "",
        "```",
        piece.content,
        "```",
        `* **CTA:** ${piece.cta}`,
        `* **Hashtags:** ${piece.hashtags}`,
        "",
        "---",
        ""
      );
    }

    return lines.join("\n");
  }

  public static toCSV(job: RepurposingJob): string {
    const headers = ["platform", "format", "content", "hook", "cta", "hashtags"];
    const rows = job.pieces.map(piece => {
      return [
        piece.platform,
        piece.format_type,
        piece.content,
        piece.hook,
        piece.cta,
        piece.hashtags
      ].map(val => `"${val.replace(/"/g, '""')}"`).join(",");
    });
    return [headers.join(","), ...rows].join("\n");
  }

  public static toBufferSchedule(job: RepurposingJob): string {
    const lines = ["# Buffer / Hootsuite Queue Schedule", ""];
    const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
    const times = ["9:00 AM", "12:00 PM", "3:00 PM", "6:00 PM"];

    job.pieces.forEach((piece, i) => {
      const day = days[i % 7];
      const time = times[i % 4];
      lines.push(
        `## 📅 ${day} ${time} — ${piece.platform.toUpperCase()} (${piece.format_type})`,
        piece.content,
        "",
        `CTA: ${piece.cta}`,
        `Hashtags: ${piece.hashtags}`,
        "",
        "---",
        ""
      );
    });

    return lines.join("\n");
  }
}
