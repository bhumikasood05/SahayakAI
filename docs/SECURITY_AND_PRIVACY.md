# Security and Privacy Notes

## Configuration
- Copy `backend/.env.example` to `backend/.env` for local development.
- Keep `backend/.env` out of version control. Never paste secrets into issues, pull requests, screenshots, logs, or README files.
- Use a unique random `SECRET_KEY` (at least 32 characters) for each environment.
- Use a dedicated least-privilege database account. Do not use a PostgreSQL superuser in production.
- Configure `CORS_ORIGINS` with exact trusted frontend origins; do not use wildcard origins with credentials.

## Credential exposure response
A database credential was previously embedded in tracked source code. Removing it from the latest source file does not remove it from Git history or existing clones. Treat that credential as compromised:
1. Change the PostgreSQL password immediately.
2. Update local `backend/.env` with the new connection string.
3. Rotate any JWT signing secret used in shared environments.
4. Review repository history, forks, caches, and logs for exposure.
5. If this repository was public, assume the old credential was readable by anyone.

## Patient data
- Use synthetic data for development and public demonstrations.
- Do not upload identifiable patient data, medical records, or private documents to this repository.
- Before handling real patient data, implement and independently review consent, data minimization, retention/deletion, encryption, access controls, audit trails, backup security, and incident response.
- Do not treat AI-generated clinical content as a diagnosis, prescription, or emergency triage decision.

## RAG integrity
- Only display citations that originate from retrieved document metadata.
- Do not invent titles, publishers, URLs, page numbers, excerpts, or confidence scores.
- Record source document version/date and validate licensing before ingestion.
- When retrieval is unavailable or no relevant passage is found, disclose that no supporting source was retrieved.

## Deployment checklist
- [ ] Rotate credentials that were ever committed.
- [ ] Set production environment variables through a secrets manager.
- [ ] Use HTTPS and secure token handling.
- [ ] Restrict CORS to the deployed frontend origin.
- [ ] Add rate limiting and request-size limits.
- [ ] Add dependency and container vulnerability scanning.
- [ ] Add database migrations and tested backups.
- [ ] Perform authorization, privacy, and security testing.
- [ ] Obtain clinical, privacy, and regulatory review before real-world healthcare use.