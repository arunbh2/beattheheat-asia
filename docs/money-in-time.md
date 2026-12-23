# Can the money reach the right people in time? and Who can act?

Two linked pages under the drought guide. `/when-the-rains-fail/money-in-time/` follows one invented family through two dry seasons and shows what a late payment does. `/when-the-rains-fail/who-can-act/` takes the four plans from Will it work here? and asks which part is missing, which role to ask and what paper shows that help arrived.

## Parts

| Part | File |
|---|---|
| All sums, pure functions | `when-the-rains-fail/money-in-time/core.js` (`CS_MIT`) |
| What a choice shows, shared by the builder and the page | `when-the-rains-fail/money-in-time/view.js` (`CS_MITV`) |
| Page behaviour | `tool.js` in each page's folder, one `tool.css` |
| Words and made-up figures | `tools/money-in-time-text.js`, `tools/who-can-act-text.js` |
| Builder, four sheets, text for AI systems | `tools/build-money-in-time.js` |
| Evidence | `research/2026-12/money-in-time/claims.js`, batch `2026-12-money-in-time` |

## What each sum means

- `timing()`: money in hand less a bill on its date. The shortfall is what is missing on that day. The signed balance is a sum, never cash: without another source the family keeps its cash and still owes the bill.
- `pressure()`: income that fell, plus costs that rose, less help that was received inside the same dates. A promise covers nothing. If nobody knows whether two figures overlap, there is no total.
- `ledger()`: money in hand by month. Loan principal is financing, its repayment isn't a cost, and only fees and interest count as a cost. Feed in kind, own food, lost earnings, promises and hours never touch cash. An entry with a fault is named and left out.
- `family()`: turns the invented family (`F`) and one choice into ledger entries. Help is never followed by higher earnings.
- `cover()`: days a store is empty between two dates. An order counts from its delivery day.
- `reconcile()`: one part of one cost against its approvals and payments. Two payments under one approval count once. A match is a question to ask, never a finding about a person.
- `fresh()`: whether an order or rule has ended, or is due to be read again.

## Rules that hold it together

- The two pages never move a figure between a family and a committee. An approval on one page isn't a receipt on the other.
- `problems()` stops the build when a case's limiting answer no longer matches what Will it work here? finds for the same made-up example, so the two can't drift apart. Only published examples are shared, by their id (`tank`, `fodder`, `food`, `solar`). Private answers are never passed on.
- A financial result never changes a hold, a disagreement or an unknown in Will it work here?.
- Every route row with a source shows only while `found()` confirms its words. A row without one is labelled as our own question. A route we couldn't establish says so.
- Rules were read on `READ` and are due again on `AGAIN` (`tools/who-can-act-text.js`). After that date the page says so by itself.
- Three missing government orders (22 and 29 September and 4 October 2026) stay named as not found.
- Nothing typed is saved, sent or put in an address. Leaving the page clears it.
- No scheme eligibility, credit view, score or ranking.

## Switch and rollback

Set `data/site/money-in-time.json` to `{ "on": false }` and rebuild. Both pages, four sheets, menu rows and the links to them go. The drought guide, Will it work here? and What is changing? stay as they were. `CS_MONEY_OFF=1` rehearses it. With `CS_WORK_OFF=1` or `CS_RAIN_OFF=1` these pages stay and drop only their links to what is off.

## To update a rule

Stage the document in `research/2026-12/money-in-time/stage.js`, run `verify-sources.yml` (`month: 2026-12-money-in-time`), edit the line in `claims.js`, move `READ` and `AGAIN`, and rebuild.

## Checks

`tools/check-money-in-time.js` (fast; every figure is written there by hand) and `tools/check-money-in-time-ui.js` (browser). These are tests of sums and pages. No family, committee, bank or office has tried either page.
