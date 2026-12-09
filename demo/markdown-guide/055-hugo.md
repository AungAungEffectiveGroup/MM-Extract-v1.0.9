> Source: https://www.markdownguide.org/tools/hugo

# Hugo Markdown Reference | Markdown Guide

Hugo Markdown Reference | Markdown Guide

[Publish your Markdown as a web page in one click with JotBird → ×](https://www.jotbird.com/)

# Hugo

[https://gohugo.io](https://gohugo.io/)

websites

[Report a problem →](https://github.com/mattcone/markdown-guide/issues/new?title=Issue%20with%20Hugo%20docs)

[Hugo](https://gohugo.io/) is a popular static site generator written in the Go programming language. Hugo is jam-packed with features, but one of its main selling points is speed — Hugo takes mere seconds to generate a site with thousands of pages. [Smashing Magazine](https://www.smashingmagazine.com/2017/03/a-little-surprise-is-waiting-for-you-here/) recently switched to Hugo from WordPress.

Hugo has excellent Markdown support out of the box. By default, Hugo uses the [Goldmark](https://github.com/yuin/goldmark/) Markdown processor which is fully CommonMark-compliant. See the [configuration instructions](https://gohugo.io/getting-started/configuration-markup/) to learn more about the extensions you can configure. You can change Hugo’s Goldmark settings in the `config.toml` file, as shown below.

` baseURL = "http://mysite.org/"
languageCode = "en-us"
title = "My Site"
theme = "ananke"

[ markup ]
taskLists = false
`
```

### Hugo Markdown Support

Hugo provides support for the following Markdown elements.

| Element | Support | Notes |
| --- | --- | --- |
| Headings | Yes |  |
| Paragraphs | Yes |  |
| Line Breaks | Yes |  |
| Bold | Yes |  |
| Italic | Yes |  |
| Blockquotes | Yes |  |
| Ordered Lists | Yes |  |
| Unordered Lists | Yes |  |
| Code | Yes |  |
| Horizontal Rules | Yes |  |
| Links | Yes |  |
| Images | Yes |  |
| Tables | Yes |  |
| Fenced Code Blocks | Yes |  |
| Syntax Highlighting | Yes |  |
| Footnotes | Yes |  |
| Heading IDs | Yes |  |
| Definition Lists | Yes |  |
| Strikethrough | Yes |  |
| Task Lists | Yes |  |
| Emoji (copy and paste) | Yes |  |
| Emoji (shortcodes) | Yes |  |
| Highlight | No |  |
| Subscript | No |  |
| Superscript | No |  |
| Automatic URL Linking | Yes |  |
| Disabling Automatic URL Linking | Yes |  |
| HTML | Yes | Disabled by default if you’re using Goldmark. To enable, set the `unsafe` option to `true` in the Goldmark configuration . |

### See Also

- [Hugo Supported Content Formats](https://gohugo.io/content-management/formats/)

- [Goldmark GitHub repository](https://github.com/yuin/goldmark/)

[https://markdownguide.offshoot.io/book/](https://markdownguide.offshoot.io/book/)

#### Take your Markdown skills to the next level.

Learn Markdown in 60 pages. Designed for both novices and experts, The Markdown Guide book is a comprehensive reference that has everything you need to get started and master Markdown syntax.

[Get the Book](https://markdownguide.offshoot.io/book/)
