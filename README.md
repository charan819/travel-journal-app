# Reminisce, a travel journal

Keep your trips with photos, tags and map pins, then replay them as a journey.

**Live demo:** https://charan819.github.io/travel-journal-app/ (the free server sleeps, so the first visit can take about a minute). Create any account to try it.

![Home page with trip cards, search and favorites](docs/screenshots/home.png)

The screenshots use made-up trips with drawn pictures.

## Features

- **Trips:** add, edit and delete, with up to 3 photos, tags and favorites
- **Journey map:** photo pins numbered by date, a dashed route and **Play journey**
- **Place search:** find a town to drop its pin, or click the map
- **Timeline:** trips by year, with counts of trips, places and photos
- **PDF book:** all trips or favorites, saved from the print window
- **Drafts:** unsaved writing comes back after a refresh
- **Profile:** change photo, username or password
- Phone layout

| Journey map | Timeline | Phone |
|---|---|---|
| ![Map with photo pins and a route](docs/screenshots/map.png) | ![Timeline with trip counts](docs/screenshots/timeline.png) | ![Phone layout](docs/screenshots/phone.png) |

## How it works

```
React (GitHub Pages) -> Express API (Render) -> MongoDB Atlas
          |
          +-> Cloudinary (photos)
```

## Design decisions

| Problem | Decision |
|---|---|
| Anyone could read, change or delete any entry | Every entry request needs a login and checks the owner |
| The server trusted the author sent by the browser | The author comes from the login session |
| Passwords could be guessed without limit | 10 failed tries, then a 15 minute wait |
| Writing was lost when saving failed | Drafts are kept in the browser until the trip is saved |
| The site and the API are on different domains | A `Secure`, `SameSite=None`, partitioned cookie in production |
| Refreshing a page on GitHub Pages gave a 404 | The app is also published as `404.html` |

## Known limits

- Login may fail in browsers that block cross-site cookies, such as Safari
- Anyone can sign up
- Photos are not private: anyone with a photo's link can open it
- No password reset by email
- No automated tests in the repository yet

## Run it

You need [Node.js](https://nodejs.org), a MongoDB database and a free [Cloudinary](https://cloudinary.com) account with an unsigned upload preset named `upload`.

`backend/.env`

```
MONGO=your_mongodb_connection_string
JWT=a_long_random_secret
PORT=5500
```

`client/.env`

```
REACT_APP_CLOUDINARY_CLOUD_NAME=your_cloud_name
```

```bash
cd backend && npm install && npm start    # API on port 5500
cd client && npm install && npm start     # app on http://localhost:3000, in a second terminal
```

## Deploy

- **API:** in Render, choose **New, Blueprint** and pick the repository ([`render.yaml`](render.yaml)). Add Render's outbound addresses to the Atlas IP access list.
- **Site:** build `client` with `PUBLIC_URL` and `REACT_APP_API_URL` set, copy `index.html` to `404.html`, and push the `build` folder to the `gh-pages` branch.

## Built with

React, React Router, Leaflet with OpenStreetMap, Node.js, Express, Mongoose, JWT, Cloudinary.

This version was built with the help of an AI coding assistant (Claude Code).

## History

This started in April 2025 as a basic MERN app for creating and viewing journal entries, kept in this repository's history.
