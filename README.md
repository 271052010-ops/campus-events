# Campus Events

Event management web app for CSCS 342. Users can sign up, post events, browse and search events, and RSVP. Organizers can edit or delete their own events.

**Group members:** _add names here_

## Tech used

- Frontend: React (Vite), React Router, CSS3, Fetch API
- Backend: Django + Django REST Framework, token auth
- Database: SQLite

## Features

- Register / login / logout (token authentication)
- Create, view, edit and delete events (only the organizer can edit or delete)
- RSVP and cancel RSVP, with a capacity limit
- Search and filter events by category
- "My Events" page showing events you're going to and events you're hosting
- Form validation on both the frontend and the backend
- Responsive layout with a mobile menu
- Error messages for failed requests, 404 page, protected routes

## Running it locally

You need Python 3.10+ and Node 18+.

### Backend

```
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
source venv/bin/activate     # Mac/Linux
pip install -r requirements.txt
python manage.py makemigrations events
python manage.py migrate
python manage.py createsuperuser   # optional, for /admin
python manage.py runserver
```

Backend runs at http://127.0.0.1:8000

Run the tests with `python manage.py test events`.

### Frontend

In a second terminal:

```
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. Vite forwards `/api` requests to Django, so both need to be running.

## API endpoints

| Method | URL | Description |
|---|---|---|
| POST | /api/auth/register/ | create account, returns token |
| POST | /api/auth/login/ | returns token |
| POST | /api/auth/logout/ | deletes token |
| GET | /api/auth/me/ | current user |
| GET | /api/events/ | list events (`?search=`, `?category=`, `?mine=true`, `?attending=true`) |
| POST | /api/events/ | create event (logged in) |
| GET | /api/events/:id/ | event details |
| PUT / DELETE | /api/events/:id/ | update / delete (organizer only) |
| POST / DELETE | /api/events/:id/rsvp/ | RSVP / cancel RSVP |

## Screenshots

_add screenshots here_
