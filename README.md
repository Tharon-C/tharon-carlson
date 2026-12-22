# Welcome to my Personal Site!

This is my personal website where I write articles about software development and my personal interests. As a front-end developer, I built this site using Gatsby, MDX and TypeScript, which allows me to write content in markdown format while still being able to use React components.

## Getting Started

To view the site locally, first, clone the repository and install the dependencies:

```
git clone <repository-url>
cd <repository-name>
npm install
```

Once the dependencies are installed, you can start the development server with the following command:

```
npm run develop
```

This will start the Gatsby development server and you can view the site at `http://localhost:8000/`.

To build the site for production, run the following command:

```
npm run build
```

## Posts from the vault

Blog posts are written in the Obsidian vault and built into `src/blog/<slug>.mdx`:

```
npm run sync-posts              # sync once
npm run sync-posts -- --watch   # keep syncing while you write
```

An article is a `.md` file in the articles directory, or a folder holding `<folder>/<folder>.md` next to its images and social posts. Only articles with `status: ready` or `published` are synced.

- `VAULT` sets the vault (default `~/vault`), used to resolve images and links.
- `BLOG_ARTICLES` or `--articles <dir>` sets the articles directory (default `<vault>/raw/blogposts/articles`). The flag wins.

## Type checking

```
npm run typecheck
```

Page queries are typed from `src/gatsby-types.d.ts`, which Gatsby regenerates while `npm run develop` runs. Give each query a name (`query BlogPost { ... }`) and it gets a `Queries.BlogPostQuery` type. Commit the file when it changes.

## Contributing

If you find any issues or want to contribute to the site, please feel free to create a pull request. Any feedback is welcome and appreciated.
