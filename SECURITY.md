# Security

Common Shade is a static website with no accounts, no database and no visitor data on a server. What a reader saves stays in their own browser. The API in `workers/api/` is read-only and holds only data already published on the site.

## Reporting a problem

1. Preferred: if this repository's **Security** tab shows **Report a vulnerability**, use it. The report is private.
2. Otherwise, use the [corrections page](https://beattheheat.asia/corrections/) to say that you have a security report and how to reach you. Please leave the details out of that first message, and out of public issues.

Helpful to include once a private channel is open: the address or file, what happens, and the steps to repeat it. Please do not include anyone's personal information, and do not test in ways that slow the site for others.

## In scope

- a script, link or file on the site that could harm a visitor
- anything that sends a visitor's saved answers off their device
- a credential or someone's personal details published by mistake
- a way to make the API write, run code or return something that is not public

## For maintainers

Keys and tokens belong only in the hosting provider's or GitHub's encrypted settings. If one is ever committed, revoke it first, then remove it: deleting a file does not remove it from Git history. `tools/check-repo-hygiene.js` looks for common kinds of secret, internal working files and personal contact details before anything is merged.
