<!-- TEMPLATE from the platform shell kit (P186). Written after the prototype and the detailed design, before the implementation plan. Short and in plain words, never a list of tables; the module below is the worked example; delete this line. -->

# {{PRODUCT_NAME}}: review before building

What will be built, for the owner to approve. The screens are in the prototype, the workflow and the rough data in `docs/product/WORKFLOW.md`, every table in `docs/architecture/ERD.md`.

**Status:** waiting for approval <!-- or: approved 2027-01-15, answers in D12–D19 -->

## Questions: what was assumed

Answer yes or no. Money, access, deleting and canceling come first. Each answer becomes a decision in the D-log.

| # | Assumed | Yes or no | Decision |
| --- | --- | --- | --- |
| 1 | A delivery that was received can't be deleted, only corrected by a return | | |
| 2 | Only an Admin sees what a delivery cost; an Editor sees the quantities | | |
| 3 | Canceling a delivery after it was paid leaves the payment, and the owner settles it by hand | | |

## Deliveries

- **Keeps:** what came in, from which supplier, to which location, and its lines. Each line points at an item; receiving it changes that item's stock.
- **Users can:** record a delivery (Editor, at their locations), receive it (Editor), cancel it (Admin), see the history (everyone who sees the location).
- **Statuses:** Draft → Received when every line is counted; Draft → Canceled by an Admin. A received delivery never goes back.
- **When it goes wrong:** a wrong count is corrected by an adjustment, with a reason.

(… one section per module)

## Changed after approval

Only the part that changes is shown and approved again.

| Date | What changes | Why | Approved | Decision |
| --- | --- | --- | --- | --- |
