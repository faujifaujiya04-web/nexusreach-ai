# Production Checklist

Perform these checks before deploying **NexusReach AI** to a production cloud server.

---

## 🔒 Security Checks
- [ ] **No Hardcoded Keys**: Verify `backend/.env` is listed in `.gitignore` and no keys are committed.
- [ ] **Secret Strength**: Generate a secure random string for `JWT_SECRET_KEY` on production.
- [ ] **Bcrypt Hashing**: Ensure passwords remain encrypted inside SQLite/PostgreSQL.
- [ ] **CORS Origin whitelist**: Update CORS configurations inside `backend/main.py` to point *only* to the production frontend domain.
- [ ] **Caspian Relays**: Verify webhook certificates on Telegram/Email.

---

## 📈 Performance Checks
- [ ] **Build Optimization**: Confirm frontend compiles cleanly using `npm run build` with chunk division.
- [ ] **Lazy Loading Verification**: Confirm sub-pages load dynamic chunks to reduce initial bundle weights.
- [ ] **Three.js Resource Cleanup**: Confirm canvas frames cancel animations on component unmount to prevent leaks.
- [ ] **Database Connection Pools**: Configure postgres connection limits if using database clusters.

---

## 🌎 multilingual & PWA Checks
- [ ] **Automated RTL Shift**: Verify Arabic and Urdu shift typography alignments.
- [ ] **Service Worker Registrations**: Confirm offline asset caches load successfully when offline.
- [ ] **Manifest files**: Check app icon dimensions and metadata.
- [ ] **Speech Synthesis Support**: Verify volume reads stop on route shifts.
