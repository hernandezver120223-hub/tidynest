# TidyNest

TidyNest is a responsive front-end prototype for booking home and office cleaning services.

## Features

- Responsive sections for services, process, reviews, about, FAQ, and booking
- Live booking estimate
- Validated booking form
- Saved bookings using browser localStorage
- View, edit, cancel, and delete booking records
- Search and status filtering
- Past-date and duplicate slot prevention
- Dark and light themes
- Keyboard-visible focus states and mobile navigation

## Run the Project

Open `index.html` directly in a browser, or serve the folder using any local static server.

Example:

```text
cd tidynest
python -m http.server 4173
```

Then open `http://localhost:4173`.

## Browser Storage

Bookings and the theme preference are stored only in the current browser using `localStorage`. Records are not sent to a server or cleaning service.

## Main Files

- `index.html` - page structure and booking form
- `styles.css` - layout, responsive design, and themes
- `script.js` - validation, estimates, persistence, and record management

