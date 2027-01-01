# Security Summary

**Reviewed Files**: 24 (payment APIs, React app & admin portal, Firestore rules, security helpers, hosting headers, and configuration)
**Issues Resolved**: 10

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Print Slip HTML Injection | `src/components/AdminPanel.tsx` | 150 | Patient-submitted appointment fields were inserted directly into raw HTML via `document.write()`. | High | Fixed | Replaced with safe DOM element creation using `textContent` and cleared `window.opener`. |
| Spreadsheet Formula Injection | `src/components/AdminPanel.tsx` | 109 | Exported CSV cells were not neutralized against leading `=`, `+`, `-`, or `@` formula characters, and used `encodeURI` data URIs. | High | Fixed | Added `escapeCsvCell` prefixing and switched to `Blob` download with revoked object URLs. |
| Patient PII Exposure | `firestore.rules`, `src/App.tsx`, `src/components/AdminPanel.tsx` | 17 / 503 / 372 | `appointments` allowed public reads (`allow read: if true`), and both the public page and signed-out admin screen listened to all patient bookings. | High | Fixed | Restricted `appointments` reads/updates/deletes strictly to verified admins and gated the admin listener on sign-in. |
| Client-Side Payment Forgery | `firestore.rules`, `src/App.tsx`, `src/components/BankPaymentModal.tsx` | 147 / 855 / 18 | Unauthenticated clients could create `appointments` marked `Paid` / `Confirmed`, and a dead `onSuccess` prop remained on the payment modal. | High | Fixed | Public creates can only save `status: 'Pending'`, `paymentStatus` in `['Pay at Hospital Counter', 'Pending Verification']`, and exact `amount: 500`. Removed unused `onSuccess` prop and added server-verified **Verify SBIePay** action for staff. |
| Missing Admin Role Checks & Collection Rules | `firestore.rules` | 9–35 | Writes allowed any authenticated user, `staff_gallery` lacked a rules block, and documents lacked field/size/type validation. | High | Fixed | Added `isVerifiedAdmin()` (`email_verified == true` plus allowlisted admin email or `admins/{uid}` record), added `staff_gallery`, and added schema/size/URL checks for every collection. |
| Unsafe Image & Redirect URLs | `src/lib/doctors.ts`, `src/lib/whatsapp.ts`, `src/components/AdminPanel.tsx` | 68 / 92 / 470 | `getDirectImageUrl` allowed arbitrary `data:` / `javascript:` URLs, admin URL inputs skipped scheme checks, and `safeOpenExternal` fell back to `location.href`. | Medium | Fixed | Added `isSafeImageUrl` allowing only `https:`, `http:`, relative `/paths`, and raster base64 images; locked WhatsApp redirects strictly to `https://wa.me/`. |
| Spoofable Redirect Host Header | `api/sbiepay/_crypto.ts` | 54 | `resolveSafeOrigin()` accepted arbitrary `Host` / `X-Forwarded-Host` values if `APP_URL` was unset. | Medium | Fixed | Restricted fallback origins to an explicit allowlist of hospital/Vercel hostnames (plus `localhost` outside production). |
| Unbounded Request Body & Upstream Hang | `api/sbiepay/_crypto.ts`, `api/sbiepay/initiate.ts`, `api/sbiepay/status.ts` | 190 / 41 / 47 | Payment routes lacked body size caps, per-IP throttling, strict calendar date checks, and outbound fetch timeouts. | Medium | Fixed | Enforced a 16 KB body limit, per-IP request throttling, Indian mobile/date/service validation, timing-safe order matching, and a 10-second verification timeout. |
| Missing Browser Security Headers | `vercel.json`, `public/.htaccess` | 37 / 31 | Hosting configs lacked `Content-Security-Policy`, `Cross-Origin-Opener-Policy`, and `X-Permitted-Cross-Domain-Policies` (and HSTS/Permissions-Policy in `.htaccess`). | Medium | Fixed | Added aligned CSP, COOP (`same-origin-allow-popups`), HSTS, `Permissions-Policy`, and `X-Permitted-Cross-Domain-Policies: none`. |
| Unused Dependencies & Dead Code | `src/lib/supabase.ts`, `src/lib/firebase.ts`, `package.json`, `.env.example` | — | Unused Supabase client module/dependency and unused Firebase error helper boilerplate increased attack surface and clutter. | Low | Fixed | Deleted `src/lib/supabase.ts`, removed `@supabase/supabase-js` and unused placeholders, and simplified `src/lib/firebase.ts`. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| Secrets & Keys | `.env.example`, `api/sbiepay/_crypto.ts` | `SBIEPAY_MERCHANT_ID` and `SBIEPAY_ENCRYPTION_KEY` live exclusively in server `process.env` with no `VITE_` prefix and no hardcoded keys. |
| Fee Integrity | `src/config/hospital.ts`, `api/sbiepay/_crypto.ts`, `firestore.rules` | The ₹500 booking fee is enforced server-side during payment initiation, verified on callback/status checks, and validated in Firestore rules. |
| Hosting & Gateway Redirects | `src/components/BankPaymentModal.tsx`, `api/sbiepay/_crypto.ts` | Checkout form posts and status queries only allow `https://test.sbiepay.sbi` and `https://www.sbiepay.sbi`. |
| Outdated Dev/Transitive Packages | `package.json`, `bun.lock` | `bun audit` flagged advisories primarily in dev/transitive packages (`vite` 5.x, `eslint`/`cross-spawn`/`js-yaml`, and transitive Firebase packages). Upgrading Vite across major versions should be tested separately before release. **Status**: Needs Follow-Up. |

## PoC Verification

### Print Token Slip HTML Injection
#### Summary
| Field | Value |
|---|---|
| Issue Type | Unsanitized HTML Rendering |
| Impact | High |
| Affected File | `src/components/AdminPanel.tsx:155` |
| Test Scenario | Appointment record with `name: '<img src=x onerror=alert(1)>'` printed from Admin Panel |

#### How It Was Fixed
Replaced raw HTML template interpolation and `document.write()` with explicit DOM creation (`createElement`) and `textContent` assignment, clearing `printWindow.opener = null`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Admin clicks Print on an appointment containing `<img src=x onerror=alert(1)>` | Enters `handlePrintTokenSlip(appt)` |
| 2 | `addRow('Patient Name:', ...)` assigns string to `tdV.textContent` | Browser renders literal text, never parses HTML tags |
| 3 | `printWindow.print()` executes | **Handled Safely** — zero script execution |

#### Conclusion
**Fix Verified** - Untrusted appointment fields can no longer execute markup or scripts in the print window.

### Forged Paid Booking & PII Scraping
#### Summary
| Field | Value |
|---|---|
| Issue Type | Missing Access Control & Client State Trust |
| Impact | High |
| Affected File | `firestore.rules:140` |
| Test Scenario | Unauthenticated `list` on `/appointments`, or `create` with `{ paymentStatus: 'Paid', status: 'Confirmed', amount: 1 }` |

#### How It Was Fixed
Restricted `get`/`list`/`update`/`delete` on `/appointments` to `isVerifiedAdmin()`, and required unauthenticated `create` requests to pass schema validation with `amount == 500`, `status == 'Pending'`, and `paymentStatus in ['Pay at Hospital Counter', 'Pending Verification']`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Anonymous client sends `list` on `/appointments` | Evaluated against `allow list: if isVerifiedAdmin()` → rejected |
| 2 | Anonymous client sends `create` with `paymentStatus: 'Paid'` or `amount: 1` | Fails `isValidAppointment()` and `paymentStatus in [...]` check → rejected |
| 3 | Valid patient booking submits `amount: 500`, `status: 'Pending'`, `paymentStatus: 'Pay at Hospital Counter'` | Passes schema and state check → **Handled Safely** |

#### Conclusion
**Fix Verified** - Patient booking data is no longer readable publicly, and attackers cannot forge paid or underpriced appointments in Firestore.

### CSV Formula Injection
#### Summary
| Field | Value |
|---|---|
| Issue Type | Spreadsheet Formula Injection |
| Impact | High |
| Affected File | `src/components/AdminPanel.tsx:108` |
| Test Scenario | Exporting an appointment where `name` is `=HYPERLINK("https://evil.example","Click")` |

#### How It Was Fixed
Added `escapeCsvCell()` in `src/lib/security.ts` to prefix any cell starting with `=`, `+`, `-`, `@`, tab, or CR with a single quote (`'`), and switched export to a `Blob` URL.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Admin clicks Export CSV | Calls `handleExportAppointmentsCSV()` |
| 2 | `escapeCsvCell('=HYPERLINK(...)')` matches `/^[=+\-@\t\r]/` | Outputs `"'=HYPERLINK(...)"` |
| 3 | Opened in Excel / Google Sheets | Treated strictly as plain text — **Handled Safely** |

#### Conclusion
**Fix Verified** - Exported CSV files safely neutralize formula-triggering characters.

### Host Header Redirect Spoofing & Oversized Payment Payload
#### Summary
| Field | Value |
|---|---|
| Issue Type | Open Redirect & Unbounded Request Body |
| Impact | Medium |
| Affected File | `api/sbiepay/_crypto.ts:88` |
| Test Scenario | Callback request with spoofed `Host: evil.example.com`, or `POST /api/sbiepay/initiate` with a 1 MB JSON body |

#### How It Was Fixed
Constrained `resolveSafeOrigin()` to an allowlist of known hospital/Vercel hostnames and added a 16 KB byte limit inside `parseRequestBody()`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Callback arrives with `Host: evil.example.com` and unset `APP_URL` | `allowedHosts.has('evil.example.com')` is `false` → falls back to `https://raahathospital.com` |
| 2 | Initiate POST exceeds 16 KB | `parseRequestBody()` destroys stream and rejects with `PAYLOAD_TOO_LARGE` → HTTP `413` |
| 3 | Request returns safely | **Handled Safely** |

#### Conclusion
**Fix Verified** - Payment redirects stay pinned to trusted site origins and oversized request bodies are rejected early.
