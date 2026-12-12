# CyberDesk: product direction (a working note)

Written 2026-12-12. This is a note to come back to, not a decision.

## Who it is for (the owner's words)

> "I was building this app for cyber security and developers."

The owner then said they are not sure about the direction any more ("now I don't know anything anymore"). So treat the audience below as the **starting intent**, and the open question as unresolved.

- **Cybersecurity people**: checking hosts, certificates, DNS, ports, hashes, what is running on a machine.
- **Developers**: quick diagnostics while building and debugging (is the port open, what does DNS say, is the cert valid, which processes are eating memory, what is that service).

## The question that is still open

When someone opens CyberDesk, who are they and what are they trying to do in that moment? The answer decides what to build next. Candidate answers, none chosen yet:

1. **A toolkit for checking my own PC's security.** Leans to: what is listening on this PC, what starts with Windows, what changed.
2. **A diagnostics toolkit for network and dev problems.** Leans to: deeper network tools, helpers for developers.
3. **A portfolio piece that shows engineering quality.** Leans to: polish, installer, docs, a small number of excellent features.

These can overlap. Nothing here has been decided.

## What exists today (2026-12-12)

- **Network Analysis:** overview, TCP latency, port check, adapters.
- **DNS Tools:** records, reverse lookup, resolver comparison.
- **SSL/TLS Inspector:** certificate, chain, findings.
- **System:** hardware facts and a connection health check.
- **Task Manager:** processes grouped by app, Windows services nested under Windows, regroup by drag or menu, end task with safety rules and honest "needs administrator" handling.
- **Security Toolbox:** password generator, text and file hashes, hash compare, entropy.
- **Reports:** collect results in memory, export Markdown or JSON.
- **Guide, command palette, custom window frame, GitHub and Ko-fi buttons.**

## Rules the app keeps (these shape any new feature)

- **Stateless:** no database, accounts or cloud. Anything kept leaves only through a file the user exports and imports.
- **Defensive only:** inspect and understand, do not attack.
- **Native APIs, not shell commands:** no `ping`, `netstat`, `tasklist` processes.
- **Validate input in the backend,** not only in the screen.
- **Honest about limits:** say what a result does and does not prove, and what needs administrator rights.
- **Local by default:** a tool only contacts what the user typed.

## Gaps noticed (a parking lot, NOT a plan)

These came out of reviewing the app, not from the owner. None is approved.

- Nothing yet looks at **this PC's own posture**: what is listening for connections, what starts with Windows, scheduled tasks.
- Task Manager cannot yet show **which process owns which network connection**.
- No way to **compare two runs** (before and after), because the app is stateless. An export-and-compare idea would fit the rules.
- No **hash lookup against a known list**, **file signature check**, or **string and metadata inspection** for a file.
- Developer-flavoured helpers (JWT decoder, URL and Base64 tools, local port-in-use finder) are not present.
- No **installer build** has been produced or tested yet (everything so far ran in the development window).

## Next step

Finish the brainstorming conversation: answer the open question above, then pick one direction, then write a short design before building anything. Until then, no new features are started.
