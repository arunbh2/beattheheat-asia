# Newsroom pilot: watching a reporter search on a low-end phone

Planned December 2026, to start with the 2 March 2027 check on the public heat pulse (the start of the hot season in
South Asia). Prepared, not yet scheduled with any partner. The owner approves every outreach message before it is sent.

## The question
When a reporter on deadline opens Common Shade on the phone they already carry, can they find what they came for, trust
it and cite it, in the time a story allows? The December 2026 search and layout fixes were made for this reader; the
pilot is their first test in real use.

## Who
- One newsroom (a heat or climate desk in South or Southeast Asia) and one research group, the two first partners the
  owner chose (December 2026). Three to five people in each, by their own choice.
- On their own phones, as they are. Note only the kind of phone (for example "Android, about three years old") and the
  network (Wi-Fi, 4G, slower), never a model number tied to a person.
- No names in any notes, files or pages. People are described by role ("reporter", "editor", "researcher").

## The session (about 30 minutes, remote or in person)
1. **Cold start (5 min).** "Open the site and tell me what you think it is for." No guidance.
2. **Five search tasks (15 min).** Each is a real deadline need. The participant types their own words; we do not
   suggest search terms.
   - Your own city: what heat is doing there and who is working on it.
   - A number for a story, with its source (for example, what heat costs workers).
   - Whether heat insurance exists in your country, and how it pays out.
   - An open job, grant or fellowship on heat (tests the "jobs" and "grants" gap found in December 2026).
   - Something you would quote: a finding with the strength of its evidence.
3. **Cite it (5 min).** Copy a link or a source into a message as they normally would (WhatsApp, email, notes).
4. **Close (5 min).** "What did you expect to find and did not?" and "What would make you come back in a hot week?"

## What we record (for each task)
- Found it: yes, partly, no. Time taken, in bands (under 1 minute, 1 to 3, over 3).
- The words typed into search, exactly (this is the data that improves ranking), and the first result tapped.
- Wrong turns: menus opened, results that misled, pages that were slow or jumped.
- Trust: did they check the source line, and would they quote it?
- No screen recordings or audio unless the participant offers it; written notes by default.

Notes go in `research/2026-12/newsroom-pilot/sessions/` as one file per session with roles only, plus a summary table.
Nothing from a session reaches a page; changes it suggests go through the usual pull request and checks.

## What would change after
- Every query that failed becomes a fixture in `tools/check-search.js` (the ranking must then put the right page first).
- Repeated wrong turns become proposals for the owner (menu words, page openings), never silent edits to the menu.
- If reporters ask for the heat pulse, the March page proposal (see the 2 March reminder) leads with what they asked.
- If the partner API is live by then, the research group is shown `/for-ai/` and the MCP tools as a second track.

## Timeline
- **January 2027:** owner approves a short invitation (draft in this folder before sending); partners confirm.
- **2 March 2027:** the reminder fires: check the heat pulse, then propose session dates.
- **March:** sessions, in the first hot weeks.
- **April:** summary of findings, failed queries added as checks, proposals to the owner.

## Limits
A handful of sessions shows where people get stuck; it does not measure how many readers do. Participants who agree to
a session are likely more patient than a reporter on deadline, so treat every failure as real and every success as
provisional.
