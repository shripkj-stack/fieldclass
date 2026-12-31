# Signed reviews

A method reaches level 5 of the status ladder, *Independently reviewed*, only through a signed review recorded here.
Nobody edits a method's review status in `validation/methods.json`: `tools/methods.py` reads this folder and sets it.

## How a review is done

A video shows the eight steps for a reviewer (3½ minutes): https://youtu.be/LDOJWQqeKME

1. The author generates the method's packet: `python tools/review_packet.py <method-id>` (the ten most-used methods
   are already in `validation/review-packets/`). The packet holds the method card, every reference case with its inputs
   and R values, the hard cases, design scenarios, simulation studies, plausibility checks and a checklist of ten items.
2. The reviewer, a statistician or ecologist who did not write the method, works through the checklist with the
   packet, the app of that version and, if they wish, R. They fill in the review form: a page for the browser that
   holds the packet and the questions, works without internet and saves the finished review as a file
   (`python tools/review_form.py <folder>` makes it from `<method-id>.review-form.json`). It asks for
   name, affiliation, ORCID, date, an answer for each item (yes, no or not applicable, with comments), a verdict,
   consent to publication, and the signed statement with their name.
3. If the reviewer agrees to publication, the returned file is saved here, unchanged, as
   `<method-id>_<YYYY-MM-DD>_<surname>.json` and committed. The form carries the SHA-256 of the packet the reviewer
   checked, so the review states exactly what was reviewed.

## What the verdict does

| Verdict | Status shown | Level 5 |
|---|---|---|
| approved | reviewed — by name (affiliation), date, version | yes, if levels 1–4 are reached |
| approved with changes | reviewed with changes requested | no |
| not approved | review: not approved | no |

The newest review of a method decides. `tools/methods.py --check` refuses a review that is incomplete: a missing
field, a checklist item without an answer, “approved” with an item answered “no”, or a statement without the
reviewer's name. A review is of one version; the card says which.

As of version 1.67 no method has been reviewed. Reviews are not written by the author, and none is invented.
