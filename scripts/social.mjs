#!/usr/bin/env node
// Schedules approved social posts from the Obsidian vault.
//
// Post files live next to their article (<articles>/<Article>/social/*.md) or, for news
// shares, in <vault>/raw/blogposts/shares/*.md. Each has frontmatter like:
//
//   type: article-post | news-share
//   channel: linkedin | devto
//   status: draft | candidate | saved | approved | scheduled | posted
//   post_date: 2027-01-05     # the day to post, set by Tharon
//   slot: "12:00"             # Eastern time; assigned here unless set by hand
//
//   npm run social                      schedule what's approved, record what's been posted
//   npm run social -- --dry-run         say what would happen, change nothing
//   npm run social -- --metrics         also pull engagement for posts at least 7 days old
//
// LinkedIn posts go through Buffer's API (https://developers.buffer.com), which posts them
// at their time. dev.to cross-posts are published here once their time has passed, from the
// post's generated src/blog/<slug>.mdx, with canonical_url pointing at tharonc.com.
//
// Keys are read from ~/.config/tharonc-social/.env (or the environment):
//   BUFFER_API_KEY, DEVTO_API_KEY, and optionally BUFFER_CHANNEL_ID.
// Directories: VAULT (default ~/vault), BLOG_ARTICLES or --articles <dir>,
// BLOG_SHARES or --shares <dir>, the same way scripts/sync-vault.mjs reads them.

import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { parse } from 'yaml'

const ROOT = path.resolve(import.meta.dirname, '..')
const SITE = 'https://www.tharonc.com'
const ZONE = 'America/New_York'
// Posting times under test, Eastern. Each post gets the one used least so far for its type.
const SLOTS = ['07:30', '09:00', '12:00', '17:00']
const METRICS_AFTER_DAYS = 7

const args = process.argv.slice(2)
const DRY = args.includes('--dry-run')
const METRICS = args.includes('--metrics')
const flag = (name) => {
  const i = args.indexOf(name)
  return i !== -1 ? args[i + 1] : undefined
}
const home = (dir) => path.resolve(dir.replace(/^~(?=$|\/)/, os.homedir()))
const VAULT = home(process.env.VAULT ?? '~/vault')
const ARTICLES = home(flag('--articles') ?? process.env.BLOG_ARTICLES ?? path.join(VAULT, 'raw/blogposts/articles'))
const SHARES = home(flag('--shares') ?? process.env.BLOG_SHARES ?? path.join(VAULT, 'raw/blogposts/shares'))

// ---------- Settings ----------

const loadEnv = () => {
  const file = path.join(os.homedir(), '.config/tharonc-social/.env')
  if (!fs.existsSync(file)) return
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    const match = line.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*?)\s*$/)
    if (match && process.env[match[1]] === undefined) process.env[match[1]] = match[2].replace(/^(['"])(.*)\1$/, '$2')
  }
}

// ---------- Post files ----------

const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/

const readPost = (file) => {
  const text = fs.readFileSync(file, 'utf8')
  const match = text.match(FRONTMATTER)
  const data = match ? (parse(match[1]) ?? {}) : {}
  return { file, data, body: match ? text.slice(match[0].length).trim() : text.trim() }
}

const postFiles = () => {
  const files = []
  if (fs.existsSync(ARTICLES)) {
    for (const entry of fs.readdirSync(ARTICLES, { withFileTypes: true })) {
      const social = path.join(ARTICLES, entry.name, 'social')
      if (entry.isDirectory() && fs.existsSync(social)) {
        for (const name of fs.readdirSync(social)) if (name.endsWith('.md')) files.push(path.join(social, name))
      }
    }
  }
  if (fs.existsSync(SHARES)) {
    for (const name of fs.readdirSync(SHARES)) if (name.endsWith('.md')) files.push(path.join(SHARES, name))
  }
  return files.map(readPost)
}

// Sets frontmatter fields line by line, so the rest of the file stays exactly as written.
const yamlValue = (value) =>
  value === null || value === undefined || value === ''
    ? ''
    : typeof value === 'number' || typeof value === 'boolean'
      ? String(value)
      : /^[\w./:@+-]+$/.test(String(value)) && !/^\d{1,2}:\d{2}$/.test(String(value))
        ? String(value)
        : JSON.stringify(String(value))

const update = (post, fields) => {
  Object.assign(post.data, fields)
  if (DRY) return
  const text = fs.readFileSync(post.file, 'utf8')
  const match = text.match(FRONTMATTER)
  let lines = match ? match[1].split(/\r?\n/) : []
  for (const [key, value] of Object.entries(fields)) {
    const line = `${key}: ${yamlValue(value)}`.trimEnd()
    const at = lines.findIndex((l) => l.startsWith(`${key}:`))
    if (at === -1) lines.push(line)
    else lines[at] = line
  }
  const head = `---\n${lines.join('\n')}\n---\n`
  fs.writeFileSync(post.file, match ? head + text.slice(match[0].length) : head + '\n' + text)
}

const name = (post) => path.relative(VAULT, post.file)
const status = (post) => String(post.data.status ?? '').toLowerCase()
const dateOf = (value) => (value instanceof Date ? value.toISOString().slice(0, 10) : value ? String(value).slice(0, 10) : '')

// ---------- Time ----------

// The UTC instant for a wall-clock date and time in New York.
const easternToUtc = (date, time) => {
  const [y, m, d] = date.split('-').map(Number)
  const [h, min] = time.split(':').map(Number)
  const guess = Date.UTC(y, m - 1, d, h, min)
  const offset = (at) => {
    const parts = Object.fromEntries(
      new Intl.DateTimeFormat('en-US', { timeZone: ZONE, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
        .formatToParts(new Date(at))
        .map((p) => [p.type, p.value])
    )
    return Date.UTC(+parts.year, parts.month - 1, +parts.day, +parts.hour, +parts.minute) - at
  }
  return new Date(guess - offset(guess - offset(guess)))
}

const todayEastern = () => new Intl.DateTimeFormat('en-CA', { timeZone: ZONE }).format(new Date())
const addDays = (date, days) => new Date(Date.UTC(...date.split('-').map((n, i) => (i === 1 ? n - 1 : +n))) + days * 864e5).toISOString().slice(0, 10)
const isWeekend = (date) => [0, 6].includes(new Date(date + 'T12:00:00Z').getUTCDay())

// ---------- Buffer ----------

const buffer = async (query, variables = {}) => {
  const response = await fetch('https://api.buffer.com', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${process.env.BUFFER_API_KEY}` },
    body: JSON.stringify({ query, variables }),
  })
  if (response.status === 429) throw new Error(`Buffer rate limit; retry after ${response.headers.get('retry-after') ?? '?'}s`)
  const json = await response.json()
  if (json.errors?.length) throw new Error(`Buffer: ${json.errors.map((e) => e.message).join('; ')}`)
  return json.data
}

let channelId
const linkedinChannel = async () => {
  if (channelId) return channelId
  if (process.env.BUFFER_CHANNEL_ID) return (channelId = process.env.BUFFER_CHANNEL_ID)
  const { account } = await buffer('query { account { organizations { id } } }')
  for (const org of account.organizations) {
    const { channels } = await buffer('query($id: OrganizationId!) { channels(input: { organizationId: $id }) { id service name } }', { id: org.id })
    const linkedin = channels.find((c) => c.service === 'linkedin')
    if (linkedin) return (channelId = linkedin.id)
  }
  throw new Error('No LinkedIn channel connected in Buffer')
}

const schedulePost = async (text, dueAt) => {
  const data = await buffer(
    `mutation($input: CreatePostInput!) {
      createPost(input: $input) {
        ... on PostActionSuccess { post { id dueAt } }
        ... on MutationError { message }
      }
    }`,
    { input: { text, channelId: await linkedinChannel(), schedulingType: 'automatic', mode: 'customScheduled', dueAt: dueAt.toISOString() } }
  )
  if (!data.createPost.post) throw new Error(`Buffer: ${data.createPost.message}`)
  return data.createPost.post.id
}

const deletePost = async (id) => {
  const data = await buffer(
    `mutation($id: PostId!) {
      deletePost(input: { id: $id }) {
        ... on DeletePostSuccess { id }
        ... on MutationError { message }
      }
    }`,
    { id }
  )
  if (!data.deletePost.id) throw new Error(`Buffer: ${data.deletePost.message}`)
}

const bufferPost = async (id) =>
  (
    await buffer(
      `query($id: PostId!) {
        post(input: { id: $id }) { id status sentAt externalLink metrics { type value } metricsUpdatedAt }
      }`,
      { id }
    )
  ).post

// ---------- dev.to ----------

const findArticle = (link) => {
  const title = String(link ?? '').replace(/^\[\[|\]\]$/g, '').split('|')[0].trim()
  const file = path.join(ARTICLES, title, `${title}.md`)
  return fs.existsSync(file) ? readPost(file).data : undefined
}

// The article as dev.to markdown, from the site's generated MDX.
const devtoBody = (slug) => {
  const file = path.join(ROOT, 'src/blog', `${slug}.mdx`)
  if (!fs.existsSync(file)) throw new Error(`${path.relative(ROOT, file)} doesn't exist; run npm run sync-posts first`)
  return fs
    .readFileSync(file, 'utf8')
    .replace(FRONTMATTER, '')
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, '')
    .replace(/\\([{}<])/g, '$1')
    .replace(/&#105;mport/g, 'import')
    .replace(/&#101;xport/g, 'export')
    .replace(/\]\(\//g, `](${SITE}/`)
    .replace(/src="\//g, `src="${SITE}/`)
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

const publishToDevto = async (post) => {
  const article = findArticle(post.data.article)
  if (!article?.slug || !article.url) throw new Error(`can't find a published article for ${post.data.article}`)
  const tags = (article.tags ?? [])
    .filter((t) => !['blog', 'blog-ideas', 'blog-draft'].includes(t))
    .map((t) => String(t).toLowerCase().replace(/[^a-z0-9]/g, ''))
    .filter(Boolean)
    .slice(0, 4)
  const response = await fetch('https://dev.to/api/articles', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/vnd.forem.api-v1+json', 'api-key': process.env.DEVTO_API_KEY },
    body: JSON.stringify({
      article: {
        title: article.title,
        description: article.description,
        body_markdown: devtoBody(article.slug),
        published: post.data.devto_published !== false,
        canonical_url: article.url,
        tags,
      },
    }),
  })
  const json = await response.json()
  if (!response.ok) throw new Error(`dev.to: ${json.error ?? response.status}`)
  return json.url
}

// ---------- Scheduling ----------

// The day each post goes out, for keeping to one post a day.
const busyDays = (posts, except) =>
  new Set(posts.filter((p) => p !== except && ['approved', 'scheduled', 'posted'].includes(status(p)) && p.data.channel === 'linkedin').map((p) => dateOf(p.data.post_date)).filter(Boolean))

const leastUsedSlot = (posts, type, date, now) => {
  const counts = Object.fromEntries(SLOTS.map((s) => [s, 0]))
  for (const p of posts) if (p.data.type === type && ['scheduled', 'posted'].includes(status(p)) && counts[p.data.slot] !== undefined) counts[p.data.slot]++
  const open = SLOTS.filter((s) => easternToUtc(date, s) > now)
  return open.sort((a, b) => counts[a] - counts[b] || SLOTS.indexOf(a) - SLOTS.indexOf(b))[0]
}

const run = async () => {
  loadEnv()
  const posts = postFiles()
  const now = new Date()
  const today = todayEastern()
  const log = (post, message) => console.log(`${DRY ? '[dry run] ' : ''}${name(post)}: ${message}`)
  const failures = []
  const attempt = async (post, fn) => {
    try {
      await fn()
    } catch (error) {
      failures.push(`${name(post)}: ${error.message}`)
    }
  }
  const needs = (key, post) => {
    if (process.env[key]) return true
    failures.push(`${name(post)}: ${key} isn't set in ~/.config/tharonc-social/.env`)
    return false
  }

  for (const post of posts) {
    const s = status(post)
    const channel = post.data.channel

    // Unscheduled or set back to saved: take it out of Buffer.
    if (channel === 'linkedin' && ['candidate', 'saved', 'draft'].includes(s) && post.data.buffer_id) {
      if (!needs('BUFFER_API_KEY', post)) continue
      await attempt(post, async () => {
        log(post, 'removed from Buffer')
        if (!DRY) await deletePost(post.data.buffer_id)
        update(post, { buffer_id: '', slot: '' })
      })
      continue
    }

    if (s === 'approved' && channel === 'linkedin') {
      if (!post.data.post_date) {
        failures.push(`${name(post)}: approved without a post_date`)
        continue
      }
      if (!needs('BUFFER_API_KEY', post)) continue
      // One post a day: a news share that lands on a taken day moves to the next free weekday.
      let date = dateOf(post.data.post_date)
      if (date < today) date = today
      let slot = post.data.slot ? String(post.data.slot) : undefined
      const busy = busyDays(posts, post)
      if (post.data.type === 'news-share') {
        while (busy.has(date) || (date !== dateOf(post.data.post_date) && isWeekend(date)) || !(slot ?? leastUsedSlot(posts, post.data.type, date, now))) {
          date = addDays(date, 1)
          slot = post.data.slot ? String(post.data.slot) : undefined
        }
      }
      slot ??= leastUsedSlot(posts, post.data.type, date, now)
      if (!slot || easternToUtc(date, slot) <= now) {
        failures.push(`${name(post)}: ${date} has no time slot left; pick another day`)
        continue
      }
      const dueAt = easternToUtc(date, slot)
      await attempt(post, async () => {
        const id = DRY ? '(dry run)' : await schedulePost(post.body, dueAt)
        log(post, `scheduled for ${date} ${slot} Eastern${date !== dateOf(post.data.post_date) ? ` (moved from ${dateOf(post.data.post_date)}, which was taken)` : ''}`)
        update(post, { status: 'scheduled', post_date: date, slot, buffer_id: id })
      })
      continue
    }

    // Scheduled in Buffer: record it once it's out.
    if (s === 'scheduled' && channel === 'linkedin' && post.data.buffer_id && easternToUtc(dateOf(post.data.post_date), String(post.data.slot ?? '23:59')) <= now) {
      if (!needs('BUFFER_API_KEY', post)) continue
      await attempt(post, async () => {
        const sent = await bufferPost(post.data.buffer_id)
        if (sent?.status === 'sent') {
          log(post, 'posted')
          update(post, { status: 'posted', posted_at: sent.sentAt, posted_url: sent.externalLink ?? '' })
        } else if (sent?.status === 'error') failures.push(`${name(post)}: Buffer couldn't post it; check Buffer`)
      })
      continue
    }

    // dev.to: published here once its time has passed.
    if (s === 'approved' && channel === 'devto') {
      const date = dateOf(post.data.post_date)
      const slot = String(post.data.slot ?? '09:00')
      if (!date || easternToUtc(date, slot) > now) continue
      if (!needs('DEVTO_API_KEY', post)) continue
      await attempt(post, async () => {
        if (DRY) devtoBody(findArticle(post.data.article)?.slug ?? '')
        const url = DRY ? '(dry run)' : await publishToDevto(post)
        log(post, `published on dev.to${DRY ? '' : `: ${url}`}`)
        update(post, { status: 'posted', posted_at: now.toISOString(), posted_url: url })
      })
      continue
    }

    // Engagement, once a LinkedIn post has had a week.
    if (METRICS && s === 'posted' && channel === 'linkedin' && post.data.buffer_id && !post.data.metrics_at) {
      const posted = new Date(post.data.posted_at ?? easternToUtc(dateOf(post.data.post_date), String(post.data.slot)))
      if (now - posted < METRICS_AFTER_DAYS * 864e5) continue
      if (!needs('BUFFER_API_KEY', post)) continue
      await attempt(post, async () => {
        const sent = await bufferPost(post.data.buffer_id)
        const value = (type) => sent?.metrics?.find((m) => m.type === type)?.value ?? ''
        log(post, 'metrics recorded')
        update(post, {
          impressions: value('impressions'),
          reactions: value('reactions'),
          comments: value('comments'),
          shares: value('reposts') || value('shares'),
          clicks: value('clicks'),
          engagement_rate: value('engagementRate'),
          metrics_at: now.toISOString(),
        })
      })
    }
  }

  for (const failure of failures) console.error(failure)
  if (failures.length) process.exitCode = 1
}

// One run at a time, so a manual run and the hourly job can't schedule a post twice.
const lock = path.join(os.tmpdir(), 'tharonc-social.lock')
try {
  fs.writeFileSync(lock, String(process.pid), { flag: 'wx' })
} catch {
  const age = Date.now() - fs.statSync(lock).mtimeMs
  if (age < 15 * 60e3) {
    console.error('Another run is in progress; try again in a minute.')
    process.exit(1)
  }
  fs.writeFileSync(lock, String(process.pid))
}
try {
  console.log(`${new Date().toISOString()} social run${DRY ? ' (dry run)' : ''}`)
  await run()
} finally {
  fs.rmSync(lock, { force: true })
}
