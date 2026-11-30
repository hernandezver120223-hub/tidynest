# TidyNest Testing Report

## Test Areas

| Area | Checks |
|---|---|
| Core workflow | Form input, estimate calculation, save, view, edit, cancel, and delete |
| Input validation | Required fields, valid phone format, past-date rejection, and empty values |
| Business rules | Cancelled records retained; duplicate saved date/time slots rejected |
| Record management | Search, status filtering, viewing details, editing, and permanent deletion |
| Persistence | Refresh the page and confirm records remain available |
| Responsive design | Check desktop, tablet, mobile widths, navigation, and horizontal overflow |
| Browser compatibility | Test in at least two browsers such as Chrome and Microsoft Edge |
| Debugging | Check browser console for JavaScript errors and broken resources |

## Recommended Test Cases

1. Open the page and confirm all major sections render.
2. Create a one-time Everyday Reset with one room and confirm the PHP 1,200 estimate.
3. Change frequency or service and confirm the estimate recalculates.
4. Submit an empty form and confirm required-field feedback appears.
5. Enter an invalid phone number and confirm submission is blocked.
6. Select a past date and confirm it cannot be submitted.
7. Save a valid booking and confirm it appears in Your bookings.
8. Refresh the page and confirm the booking remains.
9. Use search and status filters.
10. View, edit, cancel, and delete a booking.
11. Try saving the same date and time twice and confirm duplicate slots are rejected.
12. Resize the page to desktop, tablet, and mobile widths.
13. Test with the dark theme and refresh the page.

## Known Limitation

This is a front-end demonstration. It does not process real payment or send bookings to a backend service.
