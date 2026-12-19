# Pocket

A simple everyday app for notes, reminders, money, savings and habits, in English and Armenian.

- Works offline and installs on the iPhone Home Screen (Safari → Share → Add to Home Screen).
- All data stays on the device. Nothing is sent to a server. An optional PIN encrypts it (AES-GCM, key from the PIN with PBKDF2).
- The only network request is a daily exchange-rate lookup (open.er-api.com), which sends no personal data.
- Updates keep the data: the app stores a schema version and upgrades old data step by step, keeping a copy first.
