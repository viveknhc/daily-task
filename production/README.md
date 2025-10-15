# Production Deployment

This folder contains quick-start configs for deploying the frontend to Netlify and the backend to a free provider.

## Frontend (Netlify)
1. Directory: `frontend`
2. Build command: `npm run build`
3. Publish directory: `dist`
4. Environment variable: `VITE_API_BASE` set to your backend URL, e.g. `https://<your-backend>/api/`
5. Optional: include `netlify.toml` committed in `frontend/`.

## Backend (Django REST Framework)
Recommended free options:
- Render (free web service): simple, persistent deploys
- Railway (free tier): quick to set up
- Fly.io (free small VMs)

### Render (recommended)
- Create new Web Service from your Git repo.
- Build command: `pip install -r production/requirements.txt && python manage.py migrate`
- Start command: `gunicorn daily_task.wsgi:application --bind 0.0.0.0:$PORT`
- Environment:
  - `PYTHON_VERSION=3.13`
  - `DJANGO_SETTINGS_MODULE=daily_task.settings`
  - `SECRET_KEY=<generate a strong key>`
  - `DEBUG=false`
  - `ALLOWED_HOSTS=<your-render-domain>`
  - `CORS_ALLOWED_ORIGINS=https://<your-netlify-site>.netlify.app`

### Railway
- Add a Python service, set the same build/start commands and env vars as above.

### Notes
- For persistence, prefer Postgres over SQLite in production. Provide `DATABASE_URL` and use `dj-database-url`.
- Ensure CORS allows your Netlify domain.
- Update `VITE_API_BASE` on Netlify to your backend `/api/` base.

