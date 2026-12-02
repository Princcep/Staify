# Staify

Staify is a full-stack property listing web application inspired by Airbnb. Users can browse stays, create and manage listings, upload listing images, view locations on a map, and leave reviews.

## Features

- User registration and login with Passport
- Create, edit, and delete property listings
- Listing ownership authorization
- Cloudinary image uploads
- MongoDB-backed listings, users, and reviews
- Location lookup through OpenStreetMap Nominatim
- Leaflet maps on listing pages
- Review creation and deletion with author authorization
- Flash notifications and centralized error handling

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express 5
- **Database:** MongoDB with Mongoose
- **Views:** EJS and EJS-Mate
- **Authentication:** Passport, passport-local, and passport-local-mongoose
- **Sessions:** express-session with connect-mongo
- **Validation:** Joi
- **Image Storage:** Cloudinary with Multer
- **Maps:** Leaflet and OpenStreetMap

## Project Structure

```text
app.js                 Express setup and application entry point
cloudConfig.js         Cloudinary configuration
middleware.js          Authentication, ownership, and validation middleware
schema.js              Joi schemas for listings and reviews
controllers/           Application request handlers
models/                Mongoose models for users, listings, and reviews
routes/                Express route definitions
views/                 EJS layouts and templates
public/css/            Application styles and star-rating styles
public/js/             Leaflet map and browser-side JavaScript
init/                  Local sample-data initialization script
util/                  Error and async-route utilities
```

## Prerequisites

- Node.js 22.18.0 or compatible
- npm
- A MongoDB Atlas database or local MongoDB server
- A Cloudinary account

## Environment Variables

Create a `.env` file in the project root:

```env
ATLASDB_URL=mongodb://127.0.0.1:27017/Staify_db
SECRET=replace-with-a-long-random-string
CLOUD_NAME=your-cloudinary-cloud-name
CLOUD_API_KEY=your-cloudinary-api-key
CLOUD_API_SECRET=your-cloudinary-api-secret
```

For production, set `NODE_ENV=production`. The application uses the environment configuration instead of loading `.env` when this variable is set.

## Installation

```bash
npm install
```

## Run Locally

```bash
npm start
```

The application starts with Node.js on port `8080`:

```text
http://localhost:8080
```

To use the MongoDB sample data script with local MongoDB:

```bash
node init/index.js
```

The script currently connects to `mongodb://127.0.0.1:27017/Staify_db` and replaces existing listing records with the sample data in `init/data.js`.

## Application Routes

| Method | Route | Description | Authentication |
| --- | --- | --- | --- |
| GET | `/` | Redirect to `/listings` | No |
| GET | `/listings` | Browse all listings | No |
| GET | `/listings/new` | Show create-listing form | Yes |
| POST | `/listings` | Create a listing | Yes |
| GET | `/listings/:id` | Show one listing | No |
| GET | `/listings/:id/edit` | Show edit-listing form | Owner |
| PUT | `/listings/:id` | Update a listing | Owner |
| DELETE | `/listings/:id` | Delete a listing | Owner |
| POST | `/listings/:id/review` | Add a review | Yes |
| DELETE | `/listings/:id/review/:reviewid` | Delete a review | Author |
| GET/POST | `/signup` | Registration form and account creation | No |
| GET/POST | `/login` | Login form and authentication | No |
| GET | `/logout` | Log out | Yes |

## How It Works

Express entry point `app.js` connects to MongoDB, configures sessions and Passport, serves EJS views and static assets, and mounts the listing, review, and user routers.

When a listing is created, Multer sends its image to Cloudinary through `cloudConfig.js`. The listing controller then queries Nominatim for the submitted location and stores the resulting coordinates in the `geometry` field. The show page passes those coordinates to Leaflet in `public/js/map.js`.

Joi validation checks request bodies in `schema.js`. Middleware in `middleware.js` then handles login requirements, listing ownership, review authorship, flash sessions, and validation errors.

## Development Notes

- The package script named `test` is currently a placeholder and does not run a test suite.
- `init/index.js` uses a hard-coded local MongoDB URL and assigns sample listings to a fixed owner ID. Update these values before using it with a real account or database.
- Listing creation redirects back to the form if Nominatim cannot find the location, while some location-service failures allow the listing to be saved without coordinates.
- `ATLASDB_URL` is always used for the Mongoose connection and Mongo session store, including local development.

## License

This project does not currently declare a license in `package.json` or contain a license file.
