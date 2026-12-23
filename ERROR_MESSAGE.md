# Decoding masked error messages

Error reports sent to GlitchTip are masked before they leave the user's machine so they don't leak user data or file paths. The masking happens in `scrub` in `src/main/errorReporting.ts`, applied to the event message, exception values and stack frame paths. It also drops local variables, extra data, request data, the user, the server name and most breadcrumbs.

To look up a reported error, use the GlitchTip MCP.

## How text is masked

Each character is replaced by its class, one character for one code point:

| Original | Masked as |
| --- | --- |
| ASCII uppercase `A`–`Z` | `A` |
| ASCII lowercase `a`–`z` | `a` |
| Any decimal digit (ASCII or not) | `N` |
| Non-ASCII uppercase or titlecase letter (`É`, `Ж`) | `U` |
| Any other non-ASCII character (`é`, `中`, emoji, `→`) | `u` |
| ASCII punctuation, symbols and whitespace | unchanged |

So word lengths, casing, digit counts, punctuation, quotes, parentheses and line structure all survive. Stack frame paths starting with `app:///` or `node:` are not masked, so frames inside the app's own bundle are readable, and the uploaded source maps resolve them to the original source.

## Tags

- `source`: the first argument to `reportError`, e.g. `Failed to handle <channel>` for an error thrown by an IPC handler registered with `handle`. It isn't masked, so it tells you where the error was caught.

## User reports

When a user clicks Report on an error and sends it, the event isn't masked. It has the tag `user-report:true`, the exception type `UserReport`, the user's email as the event's user if they gave one, and their optional message in the `report` context. The exception's value is the full error the user saw, including its stack. Reports are grouped by the error's first line. Read the message as is; there's nothing to decode. A report without a user is anonymous.

Feedback from Help → Send Feedback… is also sent unmasked, as an info-level message event (not an exception) with the tags `user-report:true` and `source:Feedback`, the user's email as the event's user if they gave one, and their message as the event's message.

## How to decode

1. Find where the error was caught from the `source` tag and the stack trace.
2. Match the message against messages the code at that spot can produce. Search the codebase, `node_modules` or the library's source for candidates with the same shape, and confirm every word length matches.
3. Treat user data (names, values, file names) as unrecoverable. Describe only its shape, e.g. "a two-word string" or "a four-digit number", and never guess specific values.
4. Report the decoded message, which parts are certain versus inferred, what the error means and how to fix it.
5. Conclude whether it's a user error or a real bug in the app that we can fix. Give the evidence for the verdict and, for a bug, point to the code that likely causes it.

## Example

```
AAAAAA: aa aaaa aaaa aa aaaaaaaaa, aaaa '/Aaaaa/aaaa/Aaaaaaaaa/aaaaaa.aaa'
```

decodes to

```
ENOENT: no such file or directory, open '<a path with 4 segments>'
```

The app tried to open a file that doesn't exist. Whether it's a bug depends on where it was caught: a file the user picked that was moved is expected, while a file the app itself should have created is a bug.
