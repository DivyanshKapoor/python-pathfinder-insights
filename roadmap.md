# Python tutor

- [x] Build landing, learning preview, practice and adaptation screens.
- [x] Verify desktop/mobile experience and practice flow.
- [x] Enable email-link sign-in and private saved practice history; temporary-student checks passed. Actual inbox delivery remains unverified.
- [ ] Connect Adaption predictions and streaming — held until the user has a trained model and verified API details.

- [x] Rename the tutor to Python Path.
- [x] Read three concept mastery bars from browser storage, update +5/+2 after practice, and show timestamped recent activity; rule tests and browser flow passed.
- [x] Add /adaptation with three Recharts mock charts over five sessions; desktop/mobile, navigation, reload and dark-mode checks passed.
- [x] Verify keyword mock service and student ID handling — all 22 tests passed, including blocked storage and server-safe calls.
- [ ] Extend mock keyword rules — waiting for additional phrases, labels and confidence values from the user.
- [x] Add authenticated `/api/adaption`, securely collect key/model configuration, and verify validation and mock fallback (35 tests passed).
- [ ] Verify a successful live Adaption prediction — the user-provided https://adaptionlabs.ai URL rejects POST with 405; waiting for the full API path.
- [x] Handle unavailable Adaption responses without triggering a misleading preview 502; signed-in practice remains usable and all 38 tests passed.
