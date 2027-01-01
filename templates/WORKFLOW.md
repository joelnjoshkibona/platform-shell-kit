<!-- TEMPLATE from the platform shell kit (P186). Written before the prototype, and corrected when the prototype shows something missing. One page each; the delivery below is the worked example; delete this line. -->

# {{PRODUCT_NAME}}: workflow and rough data

## The workflow

Who does what, in what order, and what happens when it goes wrong.

| Step | Who | What they do | What happens next |
| --- | --- | --- | --- |
| 1 | Editor | Records a delivery from a supplier | It waits as a draft |
| 2 | Editor | Counts it and receives it | The stock goes up at that location |

| When it goes wrong | What happens |
| --- | --- |
| Canceled | Before it is received: nothing changes. After: it can't be, a return is made |
| Refused (an approval says no) | It goes back to a draft, with the reason |
| Corrected | An adjustment, with a reason; the delivery itself stays as it was |
| Refunded | The supplier's balance changes, not the stock |

## The rough data

The things kept and how they connect, in plain words. No column types yet.

- A **delivery** comes from one **supplier** to one **location**, and has many **lines**.
- A **line** is one **item**, how many came, and what each cost.
- An **item** has one **stock** per location. Only a delivery, a sale, a return or an adjustment changes it.
