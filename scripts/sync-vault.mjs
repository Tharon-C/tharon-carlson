#!/usr/bin/env node
// Builds the blog's posts from the Obsidian vault.
//
// Reads every article in the articles directory whose `status` is `ready`, `awaiting
// approval`, `scheduled` or `published`, turns its Obsidian markdown into MDX the site can build, and writes it to
// src/blog/<slug>.mdx. Images it embeds are copied to static/blog/<slug>/.
//
//   npm run sync-posts            sync once
//   npm run sync-posts -- --watch sync, then again whenever an article or attachment changes
//
// An article is either a .md file directly in the articles directory, or a folder holding
// a .md file with the folder's name (<dir>/<dir>.md) next to its images and social posts.
//
// The vault defaults to ~/vault; set VAULT to use another one. The articles directory
// defaults to <vault>/raw/blogposts/articles; set BLOG_ARTICLES or pass --articles <dir>
// (the flag wins) to read another one.

import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { parse, stringify } from 'yaml'

const ROOT = path.resolve(import.meta.dirname, '..')
const VAULT = path.resolve((process.env.VAULT ?? '~/vault').replace(/^~(?=$|\/)/, os.homedir()))
const expandHome = (dir) => path.resolve(dir.replace(/^~(?=$|\/)/, os.homedir()))
const articlesFlag = process.argv.indexOf('--articles')
const ARTICLES =
  articlesFlag !== -1 && process.argv[articlesFlag + 1]
    ? expandHome(process.argv[articlesFlag + 1])
    : process.env.BLOG_ARTICLES
      ? expandHome(process.env.BLOG_ARTICLES)
      : path.join(VAULT, 'raw/blogposts/articles')
const BLOG = path.join(ROOT, 'src/blog')
const STATIC = path.join(ROOT, 'static/blog')

const MARKER = 'Generated from the Obsidian vault by scripts/sync-vault.mjs.'
// The publishing app (social-scheduler) keeps one status per piece: an article stays
// `scheduled` while a cross-post (dev.to) is still to go out, and it's live on the site all along.
const SYNCED = new Set(['ready', 'awaiting approval', 'scheduled', 'published'])
const REQUIRED = ['title', 'slug', 'description', 'published']
// Vault tags that describe the writing pipeline, not the post.
const PIPELINE_TAGS = new Set(['blog', 'blog-ideas', 'blog-draft'])
const IMAGE = /\.(avif|gif|jpe?g|png|svg|webp)$/i

// ---------- Reading the vault ----------

const readFrontmatter = (text) => {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/)
  if (!match) return { data: {}, body: text }
  return { data: parse(match[1]) ?? {}, body: text.slice(match[0].length) }
}

// Obsidian's attachment folder, preferred when two files share a name.
const attachmentFolder = () => {
  try {
    const app = JSON.parse(fs.readFileSync(path.join(VAULT, '.obsidian/app.json'), 'utf8'))
    return app.attachmentFolderPath ? path.join(VAULT, app.attachmentFolderPath) : VAULT
  } catch {
    return VAULT
  }
}

// Every file in the vault by lowercase name, for links that give only a name.
let fileIndex
const vaultFiles = () => {
  if (fileIndex) return fileIndex
  fileIndex = new Map()
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name.startsWith('.')) continue
      const full = path.join(dir, entry.name)
      if (entry.isDirectory()) walk(full)
      else {
        const key = entry.name.toLowerCase()
        fileIndex.set(key, [...(fileIndex.get(key) ?? []), full])
      }
    }
  }
  walk(VAULT)
  return fileIndex
}

// Finds a linked file the way Obsidian does: a path from the vault root or from the
// article, else the file with that name, preferring the attachment folder.
const resolveFile = (target, articlePath) => {
  const name = decodeURIComponent(target)
  for (const candidate of [path.join(VAULT, name), path.join(path.dirname(articlePath), name)]) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) return candidate
  }
  const matches = vaultFiles().get(path.basename(name).toLowerCase()) ?? []
  const attachments = attachmentFolder()
  return matches.find((file) => file.startsWith(attachments + path.sep)) ?? matches[0]
}

// Article files: <dir>/*.md, plus <dir>/<folder>/<folder>.md for articles kept in a folder.
const articleFiles = () =>
  fs.readdirSync(ARTICLES, { withFileTypes: true }).flatMap((entry) => {
    if (entry.name.startsWith('.')) return []
    if (entry.isFile()) return entry.name.endsWith('.md') ? [path.join(ARTICLES, entry.name)] : []
    if (!entry.isDirectory()) return []
    const file = path.join(ARTICLES, entry.name, `${entry.name}.md`)
    return fs.existsSync(file) ? [file] : []
  })

const loadArticles = () =>
  articleFiles().map((file) => {
    const { data, body } = readFrontmatter(fs.readFileSync(file, 'utf8'))
    return { file, name: path.basename(file, '.md'), data, body }
  })

// ---------- Obsidian markdown to MDX ----------

// Text MDX would read as JSX or an expression.
const escapeText = (text) =>
  text
    .replace(/[{}<]/g, (char) => '\\' + char)
    // A paragraph that starts with import or export is read as code.
    .replace(/^(\s*)(i)(mport\s)|^(\s*)(e)(xport\s)/gm, (_, a, i, rest, b, e, rest2) =>
      i ? `${a}&#105;${rest}` : `${b}&#101;${rest2}`
    )

const attr = (value) => String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;')

// Obsidian puts an image's size after a pipe, |300 or |300x200: ![[image.png|300]],
// ![alt|300](image.png). In ![[image.png|text]], text that isn't a size is the alt text.
const imageSize = (options = '') => {
  const size = options.match(/^\s*(\d+)(?:x(\d+))?\s*$/)
  return size ? { width: size[1], height: size[2] } : undefined
}

const convert = (article, ctx) => {
  // The body is rendered as Obsidian reads it; the title comes from the frontmatter.
  const lines = article.body.replace(/\r\n/g, '\n').split('\n')

  // Split into fenced code, passed through as written, and text to convert.
  const blocks = []
  let text = []
  let fence = null
  const flush = () => {
    if (text.length) blocks.push({ code: false, value: text.join('\n') })
    text = []
  }
  for (const line of lines) {
    if (fence) {
      blocks.at(-1).value += '\n' + line
      if (new RegExp(`^\\s*${fence[0]}{${fence.length},}\\s*$`).test(line)) fence = null
      continue
    }
    // The site shows the title above the body, so a # heading would be a second title.
    if (/^#\s/.test(line)) ctx.warn(article, `has a # heading, "${line.replace(/^#\s+/, '')}", which shows as a second title; the title comes from the frontmatter`)
    if (/^##\s+To do\s*$/i.test(line)) ctx.warn(article, `still has a ## To do section, which shows on the site`)
    const open = line.match(/^\s*(`{3,}|~{3,})/)
    if (open) {
      flush()
      fence = open[1]
      blocks.push({ code: true, value: line })
      continue
    }
    text.push(line)
  }
  flush()

  return blocks
    .map((block) => (block.code ? block.value : convertText(block.value, article, ctx)))
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim() + '\n'
}

const convertText = (source, article, ctx) => {
  // Spans that are finished MDX are swapped for placeholders until the text around them
  // is escaped.
  const kept = []
  const keep = (value) => `\u0000${kept.push(value) - 1}\u0000`

  const image = (target, alt, { width, height } = {}) => {
    let src = target
    if (!/^https?:\/\//.test(target)) {
      const file = resolveFile(target, article.file)
      if (!file) {
        ctx.warn(article, `can't find the image "${target}"`)
        return ''
      }
      const name = path.basename(file).replace(/[^\w.-]+/g, '-')
      ctx.images.set(path.join(STATIC, ctx.slug, name), file)
      src = `/blog/${ctx.slug}/${name}`
    }
    if (!width) return keep(`![${alt.replace(/[[\]]/g, '\\$&')}](${src.replace(/[()\s]/g, encodeURIComponent)})`)
    return keep(
      `<img src="${attr(src)}" alt="${attr(alt)}" width="${width}"${height ? ` height="${height}"` : ''} />`
    )
  }

  // A link to another note: a post's page if it's on the site, else just its text.
  const noteLink = (target, label) => {
    const [note] = target.split(/[#^]/)
    const name = path.basename(decodeURIComponent(note)).replace(/\.md$/i, '')
    const post = ctx.posts.get(name.toLowerCase())
    const shown = label ?? name
    // The label is escaped with the rest of the text.
    if (post) return keep('[') + shown + keep(`](/blog/${post.slug}/)`)
    if (ctx.articles.has(name.toLowerCase())) ctx.warn(article, `links to "${name}", which isn't on the site, so it's plain text`)
    return shown
  }

  let out = source
    // Inline code, as written.
    .replace(/(`+)([\s\S]*?[^`])\1(?!`)/g, (span) => keep(span))
    // %% comments %% stay in the file as MDX comments.
    .replace(/%%([\s\S]*?)%%/g, (_, comment) => keep(`{/* ${comment.trim().replace(/\*\//g, '* /')} */}`))
    // <https://...> autolinks.
    .replace(/<((?:https?|mailto):[^>\s]+)>/g, (_, url) => keep(`[${url}](${url})`))
    // ![[embeds]]: images become images; other embedded notes aren't supported.
    .replace(/!\[\[([^\]|]+)(?:\|([^\]]*))?\]\]/g, (_, target, options) => {
      const size = imageSize(options)
      if (IMAGE.test(target.split('#')[0])) return image(target.trim(), size ? '' : (options ?? '').trim(), size)
      ctx.warn(article, `embeds "${target}", which the site can't show, so it's left out`)
      return ''
    })
    // ![alt|size](path) images.
    .replace(/!\[([^\]]*)\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g, (_, alt, target) => {
      const [text, size] = alt.split('|')
      return image(target, text.trim(), imageSize(size))
    })
    // [[Note]] and [[Note|label]].
    .replace(/\[\[([^\]|]+)(?:\|([^\]]*))?\]\]/g, (_, target, label) => noteLink(target.trim(), label?.trim()))
    // [label](Note.md): a markdown link to a note. Other link targets are kept as written.
    .replace(/\[([^\]]*)\]\(((?:[^()\s]|\([^()\s]*\))+)(\s+"[^"]*")?\)/g, (link, label, target, title = '') => {
      if (/^[a-z][\w+.-]*:|^[/#]/i.test(target)) return '[' + label + keep(`](${target}${title})`)
      if (/\.md(#.*)?$/i.test(decodeURIComponent(target))) return noteLink(target, label)
      return '[' + label + keep(`](${target}${title})`)
    })
    // ==highlights==
    .replace(/==(?=\S)([^=\n]+?)==/g, (_, inner) => keep('<mark>') + inner + keep('</mark>'))
    // > [!note] Title callouts become a blockquote with a bold title on its own line.
    .replace(/^([ \t]*(?:>[ \t]*)+)\[!([\w-]+)\][+-]?[ \t]*(.*)$/gm, (_, quote, type, title) =>
      `${quote}**${title.trim() || type[0].toUpperCase() + type.slice(1)}**\n${quote.trimEnd()}`
    )

  out = escapeText(out)
  // Placeholders can nest, so restore until none are left.
  while (/\u0000\d+\u0000/.test(out)) out = out.replace(/\u0000(\d+)\u0000/g, (_, i) => kept[i])
  return out
}

// ---------- Writing the site ----------

const writeIfChanged = (file, content) => {
  if (fs.existsSync(file) && Buffer.compare(fs.readFileSync(file), Buffer.from(content)) === 0) return false
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, content)
  return true
}

const listFiles = (dir) =>
  fs.existsSync(dir)
    ? fs.readdirSync(dir, { recursive: true, withFileTypes: true })
        .filter((entry) => entry.isFile())
        .map((entry) => path.join(entry.parentPath, entry.name))
    : []

const sync = () => {
  fileIndex = undefined
  const articles = loadArticles()
  const publishable = articles.filter((article) => SYNCED.has(String(article.data.status).toLowerCase()))

  const problems = []
  const slugs = new Map()
  for (const article of publishable) {
    const missing = REQUIRED.filter((key) => !article.data[key])
    if (missing.length) problems.push(`${article.name}: add ${missing.join(', ')} to the frontmatter`)
    const slug = article.data.slug
    if (slug && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) problems.push(`${article.name}: slug "${slug}" should be lowercase words joined by hyphens`)
    if (slug && slugs.has(slug)) problems.push(`${article.name}: slug "${slug}" is also used by ${slugs.get(slug)}`)
    slugs.set(slug, article.name)
  }
  if (problems.length) {
    console.error(`Nothing synced. Fix these articles first:\n  ${problems.join('\n  ')}`)
    return false
  }

  const ctx = {
    posts: new Map(publishable.map((article) => [article.name.toLowerCase(), article.data])),
    articles: new Set(articles.map((article) => article.name.toLowerCase())),
    images: new Map(),
    warnings: [],
    warn: (article, message) => ctx.warnings.push(`${article.name}: ${message}`),
  }

  const written = new Set()
  const changed = []
  for (const article of publishable) {
    const { data } = article
    ctx.slug = data.slug
    const tags = [].concat(data.tags ?? []).filter((tag) => !PIPELINE_TAGS.has(tag))
    const frontmatter = {
      templateKey: 'blog-post',
      title: data.title,
      date: String(data.published),
      slug: data.slug,
      description: data.description,
      featuredpost: data.featured === true,
      ...(tags.length ? { tags } : {}),
    }
    const header = `# ${MARKER} Edit the article in the vault, not this file:\n# ${path.relative(VAULT, article.file)}\n`
    const content = `---\n${header}${stringify(frontmatter)}---\n\n${convert(article, ctx)}`
    const file = path.join(BLOG, `${data.slug}.mdx`)
    written.add(file)
    if (writeIfChanged(file, content)) changed.push(path.relative(ROOT, file))
  }

  // Posts the vault no longer publishes, and the hand-written posts it now replaces.
  for (const file of listFiles(BLOG).filter((file) => file.endsWith('.mdx') && !written.has(file))) {
    const { data } = readFrontmatter(fs.readFileSync(file, 'utf8'))
    const generated = fs.readFileSync(file, 'utf8').includes(MARKER)
    if (generated || slugs.has(data.slug)) {
      fs.rmSync(file)
      changed.push(`removed ${path.relative(ROOT, file)}`)
    } else {
      ctx.warnings.push(`${path.relative(ROOT, file)} isn't from the vault; left as it is`)
    }
  }

  // Images: copy what the posts use, remove what they no longer do.
  for (const [dest, source] of ctx.images) {
    if (writeIfChanged(dest, fs.readFileSync(source))) changed.push(path.relative(ROOT, dest))
  }
  for (const file of listFiles(STATIC).filter((file) => !ctx.images.has(file))) {
    fs.rmSync(file)
    changed.push(`removed ${path.relative(ROOT, file)}`)
  }
  for (const dir of fs.existsSync(STATIC) ? fs.readdirSync(STATIC) : []) {
    const full = path.join(STATIC, dir)
    if (fs.statSync(full).isDirectory() && !fs.readdirSync(full).length) fs.rmdirSync(full)
  }

  const skipped = articles.length - publishable.length
  console.log(
    `Synced ${publishable.length} posts from ${ARTICLES.replace(os.homedir(), '~')}` +
      ` (${skipped} not ready yet).` +
      (changed.length ? `\n  ${changed.join('\n  ')}` : ' No changes.')
  )
  if (ctx.warnings.length) console.warn(`Warnings:\n  ${ctx.warnings.join('\n  ')}`)
  return true
}

const ok = sync()

if (process.argv.includes('--watch')) {
  let timer
  const again = () => {
    clearTimeout(timer)
    timer = setTimeout(() => {
      try {
        sync()
      } catch (error) {
        console.error(error)
      }
    }, 300)
  }
  fs.watch(ARTICLES, { recursive: true }, again)
  const attachments = attachmentFolder()
  if (attachments !== VAULT && fs.existsSync(attachments)) fs.watch(attachments, { recursive: true }, again)
  console.log('Watching the vault for changes.')
} else if (!ok) {
  process.exitCode = 1
}
