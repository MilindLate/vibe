// backend/prisma/seed-rich.js
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();
const BASE_URL = process.env.APP_URL || 'http://localhost:3000';

const CREATORS = [
  {
    id: 'creator-tech-maya',
    username: 'maya_codes',
    displayName: 'Maya Lin',
    bio: 'Full-stack engineer | Building AI tools & TypeScript tips 💻🚀',
    isVerified: true,
    color: '06B6D4',
    theme: 'tech',
    tags: ['tech', 'coding', 'ai'],
    videos: [
      { title: 'Building an AI agent in 60s', desc: 'Clean TypeScript patterns for streaming LLM apps #tech #coding #ai', views: 48200, likes: 3420, shares: 310 },
      { title: 'VS Code shortcuts I use daily', desc: 'Save 30 mins every day with these 4 keybindings #coding #tech', views: 19400, likes: 1280, shares: 95 },
    ],
  },
  {
    id: 'creator-fitness-kai',
    username: 'kai_lifts',
    displayName: 'Kai Vance',
    bio: 'Certified Strength Coach | Daily 15-min HIIT & mobility 🔥',
    isVerified: true,
    color: 'EF4444',
    theme: 'fitness',
    tags: ['fitness', 'workout', 'health'],
    videos: [
      { title: 'Morning 10-Min Core Burner', desc: 'No equipment needed — hit this right after waking up! #fitness #workout', views: 62500, likes: 5190, shares: 640 },
      { title: 'Fix your squat depth today', desc: '3 ankle mobility drills before leg day #fitness #health', views: 27800, likes: 1840, shares: 210 },
    ],
  },
  {
    id: 'creator-cooking-sofia',
    username: 'chef_sofia',
    displayName: 'Sofia Rossi',
    bio: '60-second street food & late night ramen recipes 🍜✨',
    isVerified: true,
    color: 'EA580C',
    theme: 'cooking',
    tags: ['food', 'cooking', 'recipe'],
    videos: [
      { title: '5-Minute Spicy Garlic Ramen', desc: 'Crispy chili oil + soft boiled egg = perfection #food #cooking #recipe', views: 91300, likes: 8740, shares: 1120 },
      { title: 'Crispy smashed potatoes', desc: 'Golden crunch every single time #recipe #food', views: 34100, likes: 2650, shares: 340 },
    ],
  },
  {
    id: 'creator-travel-leo',
    username: 'leo_wanders',
    displayName: 'Leo Sato',
    bio: 'Chasing sunsets across Japan & Europe ✈️📸',
    isVerified: false,
    color: 'EC4899',
    theme: 'travel',
    tags: ['travel', 'japan', 'vlog'],
    videos: [
      { title: 'Hidden alleyways of Kyoto at dusk', desc: 'Golden hour walk before the crowds arrive #travel #japan #vlog', views: 54700, likes: 4320, shares: 480 },
      { title: 'Packing 10 days in 1 backpack', desc: 'Minimalist carry-on setup for spring #travel #vlog', views: 18200, likes: 970, shares: 88 },
    ],
  },
  {
    id: 'creator-music-zara',
    username: 'zara_beats',
    displayName: 'Zara Cole',
    bio: 'Producer & synth nerd | Free lofi stems in bio 🎧🎹',
    isVerified: true,
    color: '8B5CF6',
    theme: 'music',
    tags: ['music', 'lofi', 'producer'],
    videos: [
      { title: 'Making a midnight lofi beat from scratch', desc: 'Rhodes chords + dusty vinyl drums #music #lofi #producer', views: 41900, likes: 3890, shares: 420 },
      { title: 'Sampling rain outside my studio', desc: 'Turned street ambience into a chill pad #music #producer', views: 22600, likes: 1920, shares: 165 },
    ],
  },
  {
    id: 'creator-dance-nyx',
    username: 'nyx_moves',
    displayName: 'Nyx Rivera',
    bio: 'Choreographer | Neon studio sessions & tutorials 💃⚡',
    isVerified: true,
    color: 'FE2C55',
    theme: 'dance',
    tags: ['dance', 'choreo', 'music'],
    videos: [
      { title: 'Neon Groove 8-Count Challenge', desc: 'Tag me if you try this footwork combo! #dance #choreo', views: 112000, likes: 12400, shares: 1850 },
      { title: 'Slow-mo breakdown: wrist roll', desc: 'Step-by-step tutorial for beginners #dance #choreo', views: 45100, likes: 3780, shares: 510 },
    ],
  },
  {
    id: 'creator-gaming-ace',
    username: 'ace_fps',
    displayName: 'Ace Mercer',
    bio: 'Immortal rank clips & custom aim routines 🎮⚡',
    isVerified: false,
    color: '10B981',
    theme: 'gaming',
    tags: ['gaming', 'esports', 'clips'],
    videos: [
      { title: '1v4 Cyber Arena Clutch', desc: 'Wait for the final flick shot! #gaming #esports #clips', views: 76400, likes: 6210, shares: 730 },
      { title: 'Best mouse sensitivity settings 2026', desc: 'Dial in your micro-adjustments fast #gaming #esports', views: 29500, likes: 1640, shares: 190 },
    ],
  },
  {
    id: 'creator-art-claire',
    username: 'claire_draws',
    displayName: 'Claire Monet',
    bio: 'Digital illustrator | Procreate brushes & color theory 🎨✨',
    isVerified: false,
    color: 'C026D3',
    theme: 'art',
    tags: ['art', 'illustration', 'design'],
    videos: [
      { title: '60s Cyberpunk Portrait Speedpaint', desc: 'Neon rim lighting makes everything pop #art #illustration', views: 38900, likes: 3560, shares: 295 },
      { title: '3 color palettes that never miss', desc: 'Save this for your next poster design #art #design', views: 24300, likes: 2150, shares: 310 },
    ],
  },
  {
    id: 'creator-comedy-max',
    username: 'max_pov',
    displayName: 'Max Sterling',
    bio: 'Daily tech-office POVs & relatable skits 😂☕',
    isVerified: false,
    color: '84CC16',
    theme: 'comedy',
    tags: ['comedy', 'funny', 'pov'],
    videos: [
      { title: 'POV: Monday standup before coffee', desc: '"Yeah, just wrapping up that ticket..." #comedy #funny #pov', views: 84200, likes: 7910, shares: 1340 },
      { title: 'When production breaks on Friday 5PM', desc: 'Everyone suddenly goes offline #comedy #funny', views: 59800, likes: 5430, shares: 920 },
    ],
  },
  {
    id: 'creator-fashion-aria',
    username: 'aria_fits',
    displayName: 'Aria Park',
    bio: 'Tokyo streetwear & minimalist capsule wardrobes 🧥🖤',
    isVerified: true,
    color: '71717A',
    theme: 'fashion',
    tags: ['fashion', 'streetwear', 'style'],
    videos: [
      { title: 'Autumn Layering: 3 Monochrome Fits', desc: 'Oversized trench + wide trousers combo #fashion #streetwear #style', views: 51400, likes: 4480, shares: 390 },
      { title: 'Thrifted vintage leather jacket', desc: 'Styled 4 ways for fall #fashion #style', views: 21700, likes: 1790, shares: 140 },
    ],
  },
  {
    id: 'creator-photo-noah',
    username: 'noah_frames',
    displayName: 'Noah Brooks',
    bio: '35mm film & golden hour street portraits 📷🌅',
    isVerified: false,
    color: 'D97706',
    theme: 'photo',
    tags: ['photography', 'film', 'portraits'],
    videos: [
      { title: '50mm f/1.4 Golden Hour Portraits', desc: 'Backlight + reflector trick for warm skin tones #photography #portraits', views: 33600, likes: 2890, shares: 260 },
      { title: 'Why I still shoot 35mm film', desc: 'Nothing beats real grain and patience #photography #film', views: 16900, likes: 1310, shares: 105 },
    ],
  },
  {
    id: 'creator-mindset-elena',
    username: 'elena_focus',
    displayName: 'Elena Vance',
    bio: 'Deep work habits, journaling & 5AM routines 📖💙',
    isVerified: false,
    color: '3B82F6',
    theme: 'mindset',
    tags: ['motivation', 'daily', 'mindset'],
    videos: [
      { title: 'My 5AM Deep Focus Reset', desc: 'No phone for the first 45 minutes changes everything #motivation #daily #mindset', views: 44800, likes: 4120, shares: 570 },
      { title: '2-Minute Evening Brain Dump', desc: 'Sleep better by clearing tomorrow’s tasks #mindset #daily', views: 25400, likes: 2290, shares: 310 },
    ],
  },
];

const MUSIC_TRACKS = [
  { id: 'music-lofi-rain', title: 'Midnight Rain', artist: 'Zara Cole', audioUrl: `${BASE_URL}/uploads/videos/theme_music.webm`, duration: 15.0 },
  { id: 'music-neon-pulse', title: 'Neon Pulse', artist: 'Nyx Beats', audioUrl: `${BASE_URL}/uploads/videos/theme_dance.webm`, duration: 15.0 },
  { id: 'music-cyber-drift', title: 'Cyber Drift', artist: 'SynthLab', audioUrl: `${BASE_URL}/uploads/videos/theme_tech.webm`, duration: 15.0 },
  { id: 'music-golden-hour', title: 'Golden Horizon', artist: 'Leo Acoustic', audioUrl: `${BASE_URL}/uploads/videos/theme_travel.webm`, duration: 15.0 },
  { id: 'music-hype-mode', title: 'Hype Mode', artist: 'Kai Audio', audioUrl: `${BASE_URL}/uploads/videos/theme_fitness.webm`, duration: 15.0 },
  { id: 'music-cafe-vibes', title: 'Morning Espresso', artist: 'LoFi Collective', audioUrl: `${BASE_URL}/uploads/videos/theme_cooking.webm`, duration: 15.0 },
];

const SAMPLE_COMMENTS = [
  'This is super clean!! 🔥',
  'Needed this today, saved!',
  'The editing and colors look amazing 😍',
  'Tried this myself and it worked immediately!',
  'Underrated creator right here 👏',
  'Wait for the transition at the end 🔥',
  'Instant follow! Keep dropping these 🙌',
  'Literally watching this on repeat 💯',
];

async function main() {
  console.log('Seeding rich creators, music, videos, follows, likes, and comments...');
  const passwordHash = await bcrypt.hash('password123', 10);

  // Fix testuser1 broken local avatar.jpg if present
  await prisma.user.updateMany({
    where: { avatarUrl: { contains: 'uploads/avatars/avatar.jpg' } },
    data: { avatarUrl: 'https://ui-avatars.com/api/?name=Test+User&background=FE2C55&color=fff&size=200' },
  });

  // Upsert music tracks
  for (const m of MUSIC_TRACKS) {
    await prisma.music.upsert({
      where: { id: m.id },
      update: { title: m.title, artist: m.artist, audioUrl: m.audioUrl, duration: m.duration },
      create: m,
    });
  }

  // Upsert all hashtags
  const allTags = Array.from(new Set(CREATORS.flatMap((c) => c.tags)));
  for (const tag of allTags) {
    await prisma.hashtag.upsert({
      where: { name: tag },
      update: {},
      create: { id: `tag-${tag}`, name: tag },
    });
  }

  const createdUsers = [];
  const createdVideos = [];

  for (let i = 0; i < CREATORS.length; i++) {
    const c = CREATORS[i];
    const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(c.displayName)}&background=${c.color}&color=fff&size=200`;

    const user = await prisma.user.upsert({
      where: { email: `${c.username}@vibe.app` },
      update: {
        displayName: c.displayName,
        bio: c.bio,
        avatarUrl,
        isVerified: c.isVerified,
      },
      create: {
        id: c.id,
        username: c.username,
        email: `${c.username}@vibe.app`,
        passwordHash,
        displayName: c.displayName,
        bio: c.bio,
        avatarUrl,
        isVerified: c.isVerified,
        role: 'USER',
        likesCount: c.videos.reduce((s, v) => s + v.likes, 0),
      },
    });
    createdUsers.push(user);

    for (let vIdx = 0; vIdx < c.videos.length; vIdx++) {
      const v = c.videos[vIdx];
      const videoId = `rich-video-${c.theme}-${vIdx}`;
      const music = MUSIC_TRACKS[(i + vIdx) % MUSIC_TRACKS.length];
      const videoUrl = `${BASE_URL}/uploads/videos/theme_${c.theme}.webm`;
      const thumbnailUrl = `${BASE_URL}/uploads/thumbnails/theme_${c.theme}.jpg`;
      // Stagger createdAt within the last 48 hours so FYP 7-day pool has all fresh content
      const createdAt = new Date(Date.now() - (i * 2 + vIdx) * 3600 * 1000);

      const video = await prisma.video.upsert({
        where: { id: videoId },
        update: {
          title: v.title,
          description: v.desc,
          videoUrl,
          thumbnailUrl,
          musicId: music.id,
          viewsCount: v.views,
          likesCount: v.likes,
          sharesCount: v.shares,
          createdAt,
        },
        create: {
          id: videoId,
          userId: user.id,
          title: v.title,
          description: v.desc,
          videoUrl,
          thumbnailUrl,
          duration: 5.0,
          status: 'ACTIVE',
          privacyLevel: 'PUBLIC',
          musicId: music.id,
          viewsCount: v.views,
          likesCount: v.likes,
          commentsCount: 3,
          sharesCount: v.shares,
          createdAt,
          hashtags: {
            create: c.tags.map((tag) => ({
              hashtag: { connect: { name: tag } },
            })),
          },
        },
      });
      createdVideos.push(video);
    }
  }

  // Create realistic follow graph between creators + testuser1
  const testUser = await prisma.user.findUnique({ where: { username: 'testuser1' } });
  const followTargets = testUser ? [testUser, ...createdUsers] : createdUsers;

  for (let i = 0; i < createdUsers.length; i++) {
    const follower = createdUsers[i];
    // Each creator follows 3 other creators
    for (let offset = 1; offset <= 3; offset++) {
      const target = createdUsers[(i + offset) % createdUsers.length];
      await prisma.follow.upsert({
        where: { followerId_followingId: { followerId: follower.id, followingId: target.id } },
        update: {},
        create: { followerId: follower.id, followingId: target.id, status: 'ACCEPTED' },
      });
    }
  }

  if (testUser) {
    // Have testuser1 follow the first 5 rich creators so Following feed is populated
    for (let i = 0; i < 5; i++) {
      await prisma.follow.upsert({
        where: { followerId_followingId: { followerId: testUser.id, followingId: createdUsers[i].id } },
        update: {},
        create: { followerId: testUser.id, followingId: createdUsers[i].id, status: 'ACCEPTED' },
      });
    }
  }

  // Sync accurate followersCount / followingCount for all involved users
  for (const u of followTargets) {
    const [followersCount, followingCount] = await Promise.all([
      prisma.follow.count({ where: { followingId: u.id, status: 'ACCEPTED' } }),
      prisma.follow.count({ where: { followerId: u.id, status: 'ACCEPTED' } }),
    ]);
    await prisma.user.update({
      where: { id: u.id },
      data: { followersCount, followingCount },
    });
  }

  // Add real Likes & Comments on each rich video so Liked tabs and comment sheets are populated
  for (let vIdx = 0; vIdx < createdVideos.length; vIdx++) {
    const vid = createdVideos[vIdx];
    for (let k = 0; k < 3; k++) {
      const actor = createdUsers[(vIdx + k + 1) % createdUsers.length];
      await prisma.like.upsert({
        where: { userId_videoId: { userId: actor.id, videoId: vid.id } },
        update: {},
        create: { userId: actor.id, videoId: vid.id },
      });

      const commentId = `rich-comment-${vid.id}-${k}`;
      await prisma.comment.upsert({
        where: { id: commentId },
        update: {},
        create: {
          id: commentId,
          videoId: vid.id,
          userId: actor.id,
          content: SAMPLE_COMMENTS[(vIdx + k) % SAMPLE_COMMENTS.length],
        },
      });
    }
    const commentTotal = await prisma.comment.count({ where: { videoId: vid.id } });
    await prisma.video.update({
      where: { id: vid.id },
      data: { commentsCount: commentTotal },
    });
  }

  console.log(`Seeded ${createdUsers.length} diverse creators, ${createdVideos.length} themed videos, ${MUSIC_TRACKS.length} music tracks, follows, likes, and comments.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
