# OG Mentor Reviews Inbox (`studio_data/mentor_reviews/`)

Store read-only architectural and creative review memoranda generated under `docs/OG_MENTOR_CHARTER.md` here using filenames:

`YYYY-MM-DD_<topic>.md`

Rules:
- The OG Mentor is strictly read-only and never acquires `state/active_writer.lock` or modifies `game/`, `studio/`, or `state/`.
- Only an authorized writer (holding `state/active_writer.lock`) or the Game Director places finished review notes in this folder.
