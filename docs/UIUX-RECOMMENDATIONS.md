# UI/UX recommendations (not implemented: they would change behaviour)

These were noticed during the modernization. None were applied, per the zero-regression rule.

1. **Bundle size**: the main JS chunk is ~4.1 MB (1.26 MB gzip). Route-level code splitting (`React.lazy`) and loading admin routes separately would cut first-load time noticeably. This changes module loading, so it needs approval.
2. **Hidden scrollbars**: `index.css` hides all scrollbars globally (`display: none !important`) to suit ScrollSmoother. This hurts discoverability of scrollable regions (tables, modals). Consider restoring them for admin.
3. **`alert()` on 401/403** in `src/lib/api.js` redirects with a blocking browser alert. A toast + redirect would be friendlier, but it alters auth-flow behaviour.
4. **Dev test data on the live home page** (e.g. Material Specialization entries like "SDSD", "KJKLJKLJKL") is content, not code: clean it in the admin panel.
5. **Dead code flagged by lint** (47 pre-existing problems, unused imports/vars) is left untouched to keep the diff focused.
6. **Admin delete flows** use a confirm modal but several pages also call `window.confirm`/`alert`; unifying on the shared dialog and toast would be more consistent.
7. **Language selector** is commented out in the navbar; Google Translate is still mounted. Decide which approach to keep.
