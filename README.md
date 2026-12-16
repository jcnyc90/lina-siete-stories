# Lina Siete Studio

Double-click **Lina Siete Studio.app** on this Mac. Keep the app in this folder with its sibling files. **Open Lina Siete Studio.command** opens the same workspace in a browser. The app and browser share the same state. The app uses the installed Python 3 (3.9+), the native macOS WebKit view and a private loopback server. It needs no account, installation service or internet connection.

The active plan is in docs/2.5D-plan.pdf. The game is a Godot 4 2D RPG with a fixed oblique drawing angle.

The **command station** shows the eight-slice 2.5D route and its current decision. Select any stop for its evidence or prerequisites. Save an incomplete review as a draft. Approving it advances the route. Reopening an earlier decision returns later approvals to drafts.

The **art room** has a playable fixed-camera Post Office study, two framing choices, the student and Spencer, a director notebook and concept/capture comparisons. Move toward the blue mailbox and enter the paper case. The **case lab** saves after each choice. The **evidence vault** contains technical receipts and an export of live director state.

The originals on the Desktop were read-only during implementation. Current human approvals, observations and play progress live in state/studio-state.json. Back up that file with the project. Logs under proofs/ are historical technical records. archive/main-runtime-f52608e.zip contains the restored legacy runtime and QA runners. It is on this Mac. An off-device restore remains outstanding.

## Development

Run from this folder:

    python3 -m unittest discover -s tests -v
    python3 tools/station.py --open

For the Mac shell, build tools/MacApp.swift with swiftc, place the executable at Lina Siete Studio.app/Contents/MacOS/Lina SieteStudio, then ad-hoc sign the local app with codesign. The shell and browser launcher use this folder as their project root. The source repo excludes runtime caches, mutable state and the large separate recovery bundle.
