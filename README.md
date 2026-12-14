# Storyblok

used to change content without code using reusable components defined on the Storyblok space and mapped to corresponding React components
Documentation - https://www.storyblok.com/technologies#react

## index.js

import react components and storyblok component equivilants here via storyblokInit function

## app.js

Fetch the home story of your Storyblok space. StoryblokComponent will resolve and render all of your Storyblok components.

## Important blocks
- Page : A content block that makes up the foundation of 90% of our site. Automatically added as you create each new story.
- Condition / Procedure Template : A content block that makes up the foundation for reusable condition / procedure pages. These do not use Page content blocks.
- Section : Used directly on content blocks to create a new section of content. Houses all other building blocks
- Layout : Layout blocks like layout_2_col, grid, etc help our content editors define the organization of smaller building blocks and are used directly inside Section blocks.

## Richtext
https://www.npmjs.com/package/storyblok-rich-text-react-renderer
    To parse the stylized data we need three elements -
        1. A parent div with a className of "richtext"
        2. The render function, imported from 'storyblok-rich-text-react-renderer'
        3. The target field used as the arguement for the render function
        i.e. - <div className="richtext">{render(content.info)}</div>
    - Styling of richtext elements can be done via styling the richtext class in globals.css

## Rendering referenced stories
src/storyblok/StoryblokPage.js holds the RELATIONS array used to resolve relations upon page upload
- Just write the page component and that component's field with refernences to resolve, separated by comma
- i.e - 'conditions_page.conditions'

## Icons
How to edit icons in Storyblok - https://github.com/jpkha/iconify-storyblok-fieldtype
Iconify icons in React https://github.com/iconify/iconify/tree/main/components/react
- To add an icon,
        1. Navigate to the story or component inside Storyblok
        2. Add an "iconBlok" to any storyblok "blocks" field type
        3. The iconBlok has a single input field that will provide a list of available icons you can choose from
        4. Picking your desired icon from the list will automatically add an icon to that component
        5. Add "import { Icon } from '@iconify/react/dist/iconify.js';" to the top of the react component

## Deployment

### Preview vs Production

https://www.storyblok.com/tp/create-preview-production-environments-and-deploy

One Vercel project, two kinds of deployment, selected by git branch:

| Branch | Vercel environment | URL | Content | Token in the JS bundle |
|---|---|---|---|---|
| `main` | Production | https://nyc-spinal.vercel.app/ | `published` | Public token |
| `preview` | Preview (branch override) | https://nyc-spinal-git-preview-bryanmf87s-projects.vercel.app/ | `draft` | Preview token |
| any other branch | Preview | auto-generated per deployment | `published` | Public token |

The live site, https://nyspinaldisorders.com/, is still hosted by GoDaddy. It isn't deployed from this repo yet.

#### Vercel environment variables (Project → Settings → Environment Variables)

| Variable | Scope | Value |
|---|---|---|
| `REACT_APP_STORYBLOK_PUBLIC_TOKEN` | Production and Preview | Storyblok public token |
| `REACT_APP_STORYBLOK_VERSION` | Production and Preview | `published` |
| `REACT_APP_STORYBLOK_VERSION` | Preview, branch `preview` | `draft` (overrides the row above) |
| `REACT_APP_STORYBLOK_PREVIEW_TOKEN` | Preview, branch `preview` only | Storyblok preview token |

- `REACT_APP_*` values are copied into the public JavaScript at build time. That is why Vercel warns that they expose secrets.
  - **Public token:** designed to be public.
  - **Preview token:** read-only, but it can read unpublished drafts. Keep it scoped to the `preview` branch, and never add it to Production.
- Changing a variable only affects new deployments. Redeploy after editing one.
- Only `published` builds generate `public/sitemap.xml`. Draft builds skip that step (see `generate-sitemap.mjs`).
- Deployment Protection (Vercel Authentication) is off, so the Storyblok Visual Editor can load the preview URL in its iframe. Anyone who finds that URL can see drafts.

#### Storyblok Visual Editor (Settings → Visual Editor)
- Default location: the `preview` branch URL above.
- Additional preview URL: Local, `https://localhost:3010/`.
- Don't use the production URL here. It only fetches published content, so live edits disappear when the page reloads on save.

#### Workflow
1. Develop locally on a feature branch, or directly on `preview` (`npm start`, then use "Local" in the Visual Editor).
2. Push to `preview`. Vercel deploys the draft site, and the Visual Editor uses it.
3. Build and check content in the Visual Editor against that deployment.
4. Merge `preview` into `main` **before** publishing content that uses new or changed bloks. Otherwise production receives content for components it doesn't have yet.
5. Publish in Storyblok. Production fetches published content at runtime, so no redeploy is needed. The sitemap only updates on the next production deploy.

#### Localhost
`.env.local` (copy it from `.env.example`) uses `draft` and the preview token, so the local Visual Editor shows drafts. To check production behaviour locally, set `REACT_APP_STORYBLOK_VERSION=published` and restart `npm start`.

##### Local HTTPS setup
The Visual Editor's local preview URL is https://localhost:3010/. `.env.local` sets `PORT=3010` and `HTTPS=true`.
- **Without** `SSL_CRT_FILE`/`SSL_KEY_FILE`, the dev server uses its own self-signed certificate. That works once Chrome trusts it.
- **For a trusted certificate:** run `mkcert -install` and `mkcert localhost` in the project root once. This creates `localhost.pem` and `localhost-key.pem`, which are git-ignored. Then add `SSL_CRT_FILE=localhost.pem` and `SSL_KEY_FILE=localhost-key.pem` to `.env.local`.
- Run `npm start`. No separate proxy is needed.
- In Chrome, allow both "Local network access" and "Apps on device" for app.storyblok.com. Without them, the editor can't load localhost.

# Design

## Color design tokens
- Storyblok holds color databases for text and background options which will reflect custom css colors
- Globals.css holds custom CSS colors: @layer utilities (brand-specific, not Tailwind-native)
- Tailwind-native colors that are used as design tokens must be safelisted in tailwind.config


=======================================

# Notes from the original developer

The "build" folder contains the compiled website files.

Drag all the contents of the build folder into the root or /public directory of the site. It is usually a directory that may contain index.html.

The "source" folder contains the source code for the website.

=======================================