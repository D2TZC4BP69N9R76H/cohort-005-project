# Coding standards

## Fail with a thrown response, not a return value

A loader or an action that cannot continue throws. It does not return an
error shape for the component to unpack.

```ts
if (!course) throw data("Course not found", { status: 404 });
```

The route then has one success path. A returned error shape gives every
component a second path to forget about.

## Parse untrusted input with a schema, at the edge

Form data, search parameters and request bodies get a zod schema before the
values reach any query. Parse once, at the boundary; after that the value has
a type and you do not check it again. Coerce numbers through the schema, not
`Number()`: `Number("")` is `0`, and an empty `lessonId` once opened lesson 0
for every learner.

The client checks a draft with the same rule the server parses it with: one
schema or one normalization function, exported by the module that owns the
data, imported by both. Two copies of "trim, then 1 to 2000 characters" drift
apart, and the Save button and the server start disagreeing (a draft that
trimmed to the saved note showed "Unsaved changes" forever).

## Check permission in the action, not only the loader

A loader guard does not protect an action. They are separate requests. For a
week anybody who was signed in could approve a refund by posting to
`/admin/refunds`.

## A route does not query data a module owns

Once a module owns a feature's data, the route asks the module for it and
does not import `~/db` or `drizzle-orm` itself. The instructor analytics
route gets everything from `instructorAnalytics`. A query in the loader
splits the feature's rules across two files, and the module's tests stop
covering what the page shows. `npm run lint:boundaries` enforces this for the
instructor analytics route only; apply it to every other module by hand. See
[app/modules/README.md](./app/modules/README.md).

## A module owns its data

A new module under `app/modules/` owns the data and the rules of its feature,
not one helper beside them. If the feature's data lives in `app/lib/` or
another module, add the behaviour there. An `index.ts` that only forwards to
one pure function in `lib/` is a shallow module: fold it into the owner.

## Arrange tests through the module under test

Test setup calls the module's own functions. When the function you need does
not exist, add it to the module rather than inserting rows directly, so a
change to how the module stores its data leaves its tests alone.

## Keep files under 5000 tokens

Keep every file under 5000 tokens. The pre-commit hook enforces it for every
file a commit touches, so a ticket that edits a larger file has to split it.

A split the token check forced is in scope for any ticket. Do not flag it as
scope creep. Confirm that it changed no behaviour: the move goes in its own
commit, before the change, so the diff of the move is the move alone.

## Wrap related writes in a transaction

Two writes that must both land, or neither, go in a transaction. If the second
one fails and the first stayed, you have invented a state nothing knows how to
read. (The refund bug: the refund was approved, the enrollment was never
ended, and the learner kept the course.)

## Do not read from the database in a loop

One query per item is N+1 queries. Use a join, or one query with an `IN`. The
notes loader ran one query per lesson, forty lessons per course.

## Paginate anything that can grow

A query with no limit is fine on a seeded database and fatal on a real one.
If the row count is a function of how long the product has been alive, add a
limit. The instructor's students page timed out on the first big course.

## Soft-delete anything a person can point at

If another row references it, or a person has a link to it, do not delete it.
Mark it deleted and filter it out on read. Deleting a lesson used to take the
learners' notes and bookmarks with it.

## Enumerations live in the schema file

A status string that the code compares against is an enum in `app/db/schema.ts`,
not a literal repeated in six places. Refund status was `"pending"` in four
files and `"Pending"` in one.

## Inject the clock

A function that calls `Date.now()` cannot be tested at a fixed moment. Take
the time as an argument. The refund window tests failed every night at
midnight until we did this.

## Keep secrets on the server

Anything the browser can read is public. A secret is read only in a
`.server` file.

## Key a controlled field by the entity it edits

A component that copies a prop into `useState` keeps that state when React
reuses it for a different row. Render it with `key={entity.id}`, so moving
from lesson A to lesson B remounts the editor instead of saving A's draft as
B's note.

## Do not put a side effect in the render path

Rendering is for working out what the output is, not for doing something.
Anything that touches the outside world belongs in an effect or an action.

## Derive, do not store

If a value can be worked out from another value you already hold, work it out.
Storing it gives you two things that must agree, and one day they will not.

```ts
// Bad
const [items, setItems] = useState(rows);
const [count, setCount] = useState(rows.length);

// Good
const [items, setItems] = useState(rows);
const count = items.length;
```

## A comment explains why

Name and extract until a comment is unnecessary. A comment earns its place
only for a _why_ the code cannot express: a technical constraint, or a link
to the ADR behind it. A comment that restates _what_ the code does goes stale
the first time the code changes.

## Product decisions live in ADRs, not comments

A comment that records a product decision ("notes sit under the video so a
student can write while they watch") is the decision's only record, and it
goes stale or vanishes with the line it sits on. Record it as an ADR in
`docs/adr/` and delete the comment. A PR that removes or reverses such a
comment names the decision in its description, and turns it into an ADR if
the decision still stands.
