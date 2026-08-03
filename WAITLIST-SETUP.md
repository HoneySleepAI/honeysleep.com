# Feishu Waitlist Setup

HoneySleep stores waitlist submissions in a Feishu Bitable table through the server-side `/api/waitlist` endpoint.

## Create the Feishu fields

Create these columns in the configured Bitable table. Field names and capitalization must match exactly.

| Column | Type | Used by |
| --- | --- | --- |
| Email | Text | Every waitlist |
| Timestamp | Text | Every waitlist |
| Source | Text | Every waitlist |
| Mattress Size | Text | Product page |
| Sleep Problem | Text | Product page |
| Purchase Timing | Text | Product page |

The Product page sends all three qualification fields. Waitlists on other pages remain email-only and leave the Product-specific columns empty.

## Configure Feishu access

1. Create a Feishu app with permission to add records to the target Bitable table.
2. Add the app as a collaborator on the Bitable base.
3. Confirm that `FEISHU_BASE_ID` and `FEISHU_TABLE_ID` in `server.js` identify the intended base and table.
4. Set `FEISHU_APP_SECRET` in the server environment. The waitlist endpoint cannot authenticate without it.
5. Set `FEISHU_APP_ID` when using an app other than the default configured in `server.js`.
6. Restart or redeploy the server after changing environment variables.

Never expose `FEISHU_APP_SECRET` in browser code or commit it to the repository.

## Verify submissions

With the server running, submit both request types and confirm that each creates a Bitable record.

Email-only request:

```json
{
  "email": "reader@example.com",
  "source": "Blogs"
}
```

The new record should populate only Email, Timestamp, and Source.

Qualified Product request:

```json
{
  "email": "shopper@example.com",
  "source": "Product",
  "mattressSize": "california-king",
  "sleepProblem": "temperature",
  "purchaseTiming": "3-6-months"
}
```

The new record should also populate Mattress Size, Sleep Problem, and Purchase Timing. Verify both the email-only request and the qualified Product request before treating the integration as ready.

If authentication fails, confirm that `FEISHU_APP_SECRET` is set and the app has access to the base. If writing fails, confirm the table IDs, column names, and Bitable permissions.
