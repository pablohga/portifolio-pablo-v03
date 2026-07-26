---
name: slug-url-pattern
description: correct pattern for generating user slug URLs in JSX
metadata: 
  node_type: memory
  type: feedback
  originSessionId: abd75819-f1a0-4947-848c-9809b9f233ff
---

Use standard template literals for slug URLs in JSX.
**Correct:** `href={`/${session?.user?.slug?.toLowerCase().replace(/\s+/g, '-')}`}`
**Wrong:** `href={\`/\${session?.user?.slug?.toLowerCase().replace(/\\s+/g, '-')}\`}`

**Why:** The wrong version uses unnecessary escaping of backticks and backslashes which is invalid/incorrect in standard TSX template strings.
